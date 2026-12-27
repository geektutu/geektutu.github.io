---
title: Linux 冷内存观测：测量冷页，更要测量归因
description: Idle Page Tracking、DAMON 与 eBPF 归因的分工、陷阱与验证方法
kind: topic
slug: linux-cold-memory
track: 系统可观测性
order: 51
updated: 2026-12-27
---

> 把「哪些内存很久没用」变成可行动的结论，需要同时回答三个问题：**页面是否被访问过、对应哪块地址、由谁分配**。少任何一个，报告都只能停留在猜测。
>
> 演示文稿：[Linux 冷内存观测 PPT](/kb/systems/slides/linux-cold-memory.html)
>
> 相关主题：[Linux 内核内存的占用归因与冷热边界](/kb/systems/topics/linux-kernel-memory/)

## 1. 为什么冷内存难测

- RSS / smaps / pmap 只有「现在占了多少」，没有「窗口内有没有访问」。占用大不等于冷，访问少也不等于能回收。
- perf / PEBS / IBS 采样能证明「热」，不能证明「冷」：没采到 ≠ 没访问，稀有访问、长周期定时任务最容易被误判。
- 内核的 PTE Accessed bit（A bit）几乎是最便宜的全量「访问过至少一次」证据，但读取/清除它会干扰页面回收和 NUMA 迁移决策；于是精确与低开销不可兼得。

因此核心思路是**分层测量**，而不是找一个「万能工具」：

```text
精确冷页判定（Idle Page Tracking）
    + 大规模低开销初筛（DAMON，可选/降级）
    + 分配归因账本（eBPF，或者托管启动前建立的 user-space 账本）
    + 可审计的报告口径（owner_source / excluded / window）
```

## 2. 两个内核机制的分工

### Idle Page Tracking：精确逐页

- 原理：向 `/sys/kernel/mm/page_idle/bitmap` 写入 bit 将页标记为 idle；标记时内核清掉映射该页的 PTE A bit，并设置 `PG_young` 补偿回收逻辑；等待窗口后读回 bitmap，仍为 idle 的页即未被访问。
- 优点：逐页（4K）精确判定，THP 以 head page 为单位；适合最终结论和候选复核。
- 限制与陷阱：
  - 只对用户映射、LRU 上的页有效；slab / 内核对象不算，zero page / KSM / locked / non-LRU 要单独过滤。
  - 标记阶段不是瞬时的：某页在窗口开始后、被标记前被访问，A bit 被随后清掉，可能误判为冷；报告必须暴露 `mark_ms`，并用多轮窗口或复核降低边界误差。
  - 前后两次 `pagemap` 快照要对齐 VA→PFN：迁移、munmap/remap、复用 PFN 的页要单列 `changed/gone/new`，不能混入 cold。
  - 共享页按 PFN 去重；THP 的 idle 位只在 head，子页要按 head 展开或整段判定（v0.1 直接排除 huge 页是常见偷懒，但生产需补上）。
  - 必须 root / `CAP_SYS_ADMIN` 才能拿到 PFN。

### DAMON：有界开销的区域采样

- 原理：对目标进程地址空间按区域采样 PTE A bit，统计 `nr_accesses` 与 `age`；自适应合并/拆分区域，开销与 region 数量相关，适合大内存和长时间监控。
- 价值：低开销初筛、没有 idle tracking 时的近似后端、异常区域发现。
- 代价：区域级近似，稀有访问可能漏采；自适应区域可能把冷热页并入同一区域；**不能单独作为最终逐页结论**。
- 关键互斥：DAMON 和 Idle Page Tracking 都会清 PTE A bit 且互不避让，**不能同时运行**；正确流程是先用 DAMON 找可疑区域，停掉后再用 idle tracking 精确复核。

### clear_refs + smaps：最后兜底

`clear_refs=1` 清访问引用位，等待后读 `smaps` 的 `Referenced`，只能到 VMA 粒度；没有逐页能力，适合旧内核/无特殊配置的粗筛。

## 3. 归因才是行动力的来源

### 核心认知：线程没有内存所有权

进程内线程共享地址空间；内核只记录物理页，不记录「哪个线程拥有它」。所谓线程归因只能是：

- **分配者线程（allocator tid）**：调用分配接口的线程，必须在分配发生前就挂载追踪；
- **首次触达线程（first-touch tid）**：触发 page fault 的线程，对共享映射、跨线程初始化更准确，但不等于分配者；
- 两者都拿不到时，只能诚实标 `unknown`，不能根据当前 VMA 或线程列表猜。

**存量分配的线程信息不可事后回溯**：工具 attach 上一个已经运行几天的进程，只能知道后续分配属于谁，旧页只能给进程/VMA 级。想覆盖存量，必须接受以下之一：

1. 目标启动前先运行常驻 agent / 以 `--launch` 托管启动目标；
2. 提前部署轻量分配账本，长期保存分配事件；
3. 接受存量页 `unknown`，只做进程/VMA 级优化（如 allocator trim、GC、池收缩仍可受益）。

### 账本设计要点

- 记录 `(tgid, tid/comm, VA range, size, time, flags/prot/fd, stack IPs)`；
- 按 `(tgid, va)` 建活跃区间集合：`mmap` 分配、`munmap` free-range 扣减/切分、`brk` 用 per-tgid 基线判断增长/收缩；free 后从活跃账本移除，避免把已释放地址归到旧分配；
- `malloc`/`free` 的精确边界和调用栈需要分配器符号 uprobe；syscall 层的 `mmap`/`brk` 只能看到大块分配和堆增长（经典 malloc 走 brk 时可归到堆区间），两者互补；
- 报告必须带置信标签：`eBPF-ledger` / `external-ledger` / `unknown (pre-existing)`；后续 first-touch 可标 `first-touch`。不要让「unknown」看起来像「确定归因」。

### eBPF 实现思路与踩坑

- **不依赖 libbpf/Aya 也能做原型**：直接 `bpf()` syscall 加载手写指令，挂 `BPF_PROG_TYPE_RAW_TRACEPOINT` 的 `sys_enter`/`sys_exit`，用 hash map 存暂存参数，用 ringbuf 发固定长度事件。用户态 mmap ringbuf 的 consumer/producer 两段映射，按 `round_up(hdr_len + 8, 8)` 推进 consumer（`hdr->len` 存的是数据长度，不含 8 字节 header，这是一个很隐蔽的错位坑）。
- **arm64 用户地址高位为 1**：`mmap` 返回值、`brk` 地址常是 `0xffff...`，按有符号 `ret <= 0` 判错会把所有成功映射当失败；要用「`ret == 0` 或 `ret >= -4095 as u64`（无符号错误区间）」判错。跨架构程序要特别注意 syscall 号和 `pt_regs` 布局。
- **`brk` 语义**：syscall 参数是 requested break，返回值是 resulting break；`brk(0)` 是查询不改变堆。必须维护基线，否则会把「0 到当前 break」误报成一次数百 MB 的分配。
- **ringbuf vs map 轮询**：ringbuf 适合持续事件流和常驻 agent；hash map 轮询实现简单、适合一次性快照或低频 fallback。高频 syscall 下必须做 tgid/cgroup 过滤（最好在 BPF 程序内过滤，用户态过滤仍会让 ringbuf 和 stack map 被其他进程事件挤占）。
- **用户态栈**：`bpf_get_stackid(ctx, stack_map, BPF_F_USER_STACK | BPF_F_REUSE_STACKID)` + 单独的 stack trace map；注意栈表容量与复用，否则事件栈 ID 会碰撞/丢失。拿到的只是原始 IP，仍需按模块做符号化：根据 `/proc/<pid>/maps` 找到 ELF，ET_EXEC 直接用 IP、PIE/DSO 减去 load bias，再用 `addr2line -e <ELF> -f -C -a` 批量解析；没有可读 ELF/调试信息时只保留原始 IP，不要伪造函数名。
- **常驻 agent 形态**：`agent --launch <cmd>` 先加载并挂载 BPF 程序，再 spawn 目标，按子进程 tgid 作用域过滤，才能保证从进程第一条分配开始都在账本里；attach 已有进程只覆盖后续分配。
- **malloc/free 需要分配器层 uprobe**：`mmap/brk` 只能看到大块分配和堆增长；通过 perf uprobe PMU（`uprobe_path`/`probe_offset`，按在线 CPU 打开 perf event，`PERF_EVENT_IOC_SET_BPF` + `ENABLE`，程序类型 `KPROBE`）在 `malloc` entry 存 `size + stack_id + ts` 到独立的 pending map，在 uretprobe 返回时读取返回指针并配对；`free` entry 按返回的精确指针从活跃账本删分配。要点：符号虚拟地址要按 ELF program header 转成文件偏移；malloc 内部可能触发 mmap/brk，所以分配器 pending map 必须与 syscall pending map 分开，否则会被覆盖。
- **BPF 端过滤优于用户态过滤**：建一个 ARRAY map `{tgid, cgroup_id}`，每个 syscall/uprobe/kprobe 程序入口用 `bpf_get_current_pid_tgid` / `bpf_get_current_cgroup_id` 对照，不匹配立即退出；否则无关进程事件仍会进 ringbuf 并挤占 stack map/ringbuf 空间。`--launch` 时 filter 在 spawn 后写入，exec 极早期事件存在极短竞争窗口，生产可用暂停启动或 cgroup 预绑规避。
- **首次触达是第三种归因**：page fault 归因可用 kprobe `handle_mm_fault`（取 address 参数，按页对齐），BPF map 以 `(tgid, page)` 为 key 只保存第一次 fault 的 `tid/comm/ts`（先 lookup 存在即跳过，再 update），用户态压缩连续页为 VA range。报告里把 allocation owner 和 `first_touch` 分布分开列：同一个分配可以“由线程 A 分配、由线程 B 首次触达”，这在共享缓冲区/跨线程初始化场景比单一归因更有指导意义。代价是每次 page fault 一次 kprobe 判断和有限 map 容量，需注意大内存目标和生产开销。

## 4. 验证方法：合成负载 + 自编测试内核

冷内存工具最大的风险是「看起来有结果，其实口径错」。有效的验证方法是**已知 ground truth 的合成负载**，而不是直接在生产服务上猜。

### 测试内核必须自己确认配置

发行版内核即使版本号是 Linux 6.6，也可能把 `CONFIG_IDLE_PAGE_TRACKING`、DAMON 关掉；先做能力探测（doctor）并给降级路径，不要假设接口存在。没有 Linux 测试机时，可以在 macOS arm64 上用 QEMU + HVF 跑 Alpine/Ubuntu 根文件系统，guest 内从 kernel.org 源码编译 Linux 6.6 测试内核：

- 打开 `IDLE_PAGE_TRACKING`、`DAMON` / `DAMON_VADDR` / `DAMON_SYSFS`、`PAGE_OWNER`、BPF/BTF/uprobe/kprobe；
- 直接 `-kernel` 启动自编 `Image` 时，把 virtio-blk / virtio-net / ext4 / 串口 / packet 等启动必需驱动编译进内核（发行版配置里它们常是模块，新内核没有配套 initramfs 会起不来）；
- 根盘用持久 qcow2 overlay 并扩容，guest 内安装编译依赖和源码构建测试内核，避免每次重启丢失环境。

### 合成负载要覆盖的不是「正常冷热」

- 冷匿名 64 MiB（初始化 touch 后不再访问）、热匿名 16 MiB（持续读写）、混合 32 MiB（前 16 热 / 后 16 冷）：验证逐页冷热划分与部分冷分配；
- 文件 mmap 16 MiB、共享匿名 8 MiB：验证分类与共享页处理；
- 4 MiB 临时分配 + `munmap`：验证 free 后从活跃账本移除；
- 8 MiB `brk` 扩展（`MADV_NOHUGEPAGE`）：验证 syscall 层堆归因；不加 `MADV_NOHUGEPAGE` 会触发 THP，被 v0.1 的 huge 排除掉——反过来成为 THP 处理缺失的回归测试；
- 真实端到端应达到的核对结果：5 个主要分配都能拿到 `tid/comm/size` 且冷字节与预期一致（混合区域约 50%）；临时映射不在活跃账本；没有账本覆盖的可执行文件/heap/stack 页显示 `unknown`，而不是被错误归给某个线程。

### 报告口径

- 同时给 `cold_bytes / assessed_bytes`（分母排除特殊页）、`by_class`（`anon_private` / `file` / `shared`）、排除计数（`new/changed/gone/zero_page/huge_page/ksm/locked/non_lru`）；
- VMA 占比用两个分母：`assessed_bytes / vma_bytes` 看驻留覆盖率（栈等稀疏 VMA 虚拟大小很大会误导），`cold_bytes / assessed_bytes` 与 `warm_bytes / assessed_bytes` 看驻留页冷/访问比例；合并相邻分配的大 VMA 仍按 VMA 区间重新聚合；
- 首次清零/初始化后闲置单独标记：`init_only`（first-touch 早于观测窗口且窗口内 0 次访问）、`touched_once`（仅 1 轮访问、之后至少 1 轮不再访问）、`first_touch_unknown_cold`（无 first-touch 证据时不猜）；并用每页 `access_rounds` 区分访问一次与多轮持续访问；
- 暴露 `mark_ms` 和实际 `observe_ms`，冷窗口以「该页标记完成之后」为准；
- 报告条目必须可回溯：`owner_source`、分配线程、VA 区间、`resident/cold/warm`、连续冷区间 `cold_ranges`、以及（若有）原始 stack IP。

## 5. 开放问题

- **冷的时间尺度**：观察窗口短于工作负载自然周期（如每天一次的定时任务）会把周期性使用误判为冷；需要多轮窗口和 `cold_streak` / `age`，而不是单次 10 秒结论。
- **THP/hugetlb**：idle 位在 head page，需要整段判定或用户态裂变大页；1GB hugetlb 和 KSM/共享页去重也要单独处理。
- **内核内存**：PTE A bit 看不到无 PTE 映射的 slab/dentry/inode cache；需要 page_owner、slab 统计或 eBPF kmem 事件，已拆成独立主题：[Linux 内核内存的占用归因与冷热边界](/kb/systems/topics/linux-kernel-memory/)。
- **首次触达**：prototype 用 kprobe `handle_mm_fault` + `(tgid, page)` map；生产需解决大内存 map 容量/淘汰、每次 fault 的开销、以及 first-touch 与 alloc-tid 并存时的展示口径，对跨线程初始化/共享缓冲区特别有价值。
- **malloc/free 符号级归因**：uprobe `malloc/free` 的原型可拿到单次分配大小/返回值/调用栈；完整覆盖还要 `calloc/realloc/new/delete`、libc 内部绕过导出符号的路径、glibc tcache/arena 跨线程复用、jemalloc/tcmalloc/musl 以及 C++/Go/Java 运行时。
- **生产开销**：常驻 eBPF 账本、BPF 内过滤、ringbuf 容量和丢弃策略、对目标吞吐/尾延迟的影响需要基准测试；诊断版 idle tracking 的标记/读取也会清 A bit，不适合无约束地在高峰期全机运行。
- **可行动性**：报告应按独占匿名冷页 > 部分冷的大分配（碎片/池未收缩）> 共享/文件页排序；默认只读诊断，不自动 `madvise`/pageout，把优化动作留给应用或显式 opt-in。

## 6. 可借鉴的 MGLRU 多代思想

Linux MGLRU（Multi-Gen LRU）用固定环上的 generation（`min_seq` / `max_seq`）代替逐页时间戳：访问过的页提升到最新代，未访问的页随代推进自然老化；匿名页和文件页各有独立代；只在回收需要时推进最老代，并用页表扫描批量检查 Accessed 位。它是「有界状态 + 分层老化」的典型设计。

对冷内存工具可采纳的思路（第一版已落地多轮窗口 + 每页 `cold_generation`；选择性只扫最老代待后续）：

- **把二元 cold bit 升级为有界代龄**：每页维护 2~4 bit 的 `cold_generation`（访问重置为最新代，未访问代龄递增），报告输出 `cold_generation / cold_age` 分层，而不是只给一个窗口内的 cold/warm；这与「长期分配但长期不用」的目标天然契合，也避免单窗口边界误差被当成最终结论。
- **连续监测只扫描最老代**：每轮只对最老代执行 idle 标记/读取，被访问的页提升到最新代，未访问的页继续留在旧代；固定代环和固定活跃集合让每轮开销有界，类似 MGLRU 只处理最老代的选择性回收，避免对热页反复清 A bit。
- **aging 与 action 分离**：MGLRU 的老化逻辑不直接等于回收决定；工具也应只做「代龄/置信度」观测，不把冷页直接等同于立即 `madvise`/pageout，动作交给应用并结合内存压力（PSI/可用内存）决策。
- **按类别分代**：匿名页、文件页、共享页分开推进代龄，避免 page cache 的读写 churn 干扰匿名堆的冷龄判断。
- **合成负载实测**：6 个已知最后访问轮次的 8MiB 区域上，严格 cold/warm 判定旧单窗口与新 4 轮方案都是 6/6；但“最近访问轮次/代龄”判定旧版仅 2/6（所有访问过的区都压成 gen0），4 轮代龄为 6/6（gen3/2/1/0 准确还原），总 mark 耗时 1ms→4ms。收益主要是分层精度与行动优先级，而不是单次二元冷热精度。
- **不要直接把 MGLRU 当数据源**：MGLRU 的代推进依赖实际回收压力，不是墙钟时间；页的代标志是内核内部状态，无稳定用户态 ABI，且不包含进程/线程/分配的归因；它还使用 PTE Accessed bit，与 idle tracking/DAMON 存在干扰。可借鉴的是数据结构和分层测量策略，而不是读取它的 generation 作为冷内存结论。

## 参考资料

- Idle Page Tracking：<https://docs.kernel.org/admin-guide/mm/idle_page_tracking.html>
- pagemap / kpageflags / clear_refs：<https://docs.kernel.org/admin-guide/mm/pagemap.html>
- DAMON Design：<https://docs.kernel.org/mm/damon/design.html>
- DAMON Usage：<https://docs.kernel.org/admin-guide/mm/damon/usage.html>
- page_owner：<https://docs.kernel.org/mm/page_owner.html>
