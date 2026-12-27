---
title: Linux 内核内存的占用归因与冷热边界
description: slab / vmalloc / percpu / page_owner / eBPF 能回答什么，为什么内核内存冷热不能照搬 PTE A-bit
kind: topic
slug: linux-kernel-memory
track: 系统可观测性
order: 52
updated: 2026-12-27
---

> 内核内存的「占用归因」已经能落地，「冷热」在 Linux 6.6 上没有通用低开销口径。
>
> 相关阅读：[Linux 冷内存观测](/kb/systems/topics/linux-cold-memory/)（用户态逐页冷页与归因）

## 1. 先把两个问题拆开

- **占用归因**：谁分配、多大、什么调用点/调用栈、哪个 cgroup、活了多久、是否泄漏。
- **冷热**：分配之后是否还在被访问。

前者可以靠 `/proc`、`/sys`、debugfs 和 eBPF 账本拼出较完整图景；后者没有对象级通用接口。**分配很久 + 释放很少 ≠ 没被访问**：长期缓存且高频读取的对象，在年龄和 churn 上与真正冷对象完全一样。

## 2. Linux 6.6 可观测面

| 来源 | 回答的问题 | 关键限制 |
| --- | --- | --- |
| `/proc/meminfo` | Slab / SReclaimable / SUnreclaim、KernelStack、PageTables、VmallocUsed、Percpu 等总量 | 粗分类，计数重叠/近似，不是严格分区 |
| `/proc/slabinfo` + `/sys/kernel/slab/<cache>/*` | 每个 slab cache 的对象数、对象大小、slabs/order、aliases、`reclaim_account` | 通常需 root；cache 合并会混淆调用点；无年龄/访问 |
| `/proc/vmallocinfo` | 每个 vmalloc/vmap/ioremap 区域的调用者、大小、页数 | 通常需 root；caller 是单点地址不是完整栈；`vmap` 可共享页，页数相加会高估唯一物理内存；排除 `ioremap` |
| cgroup v2 `memory.stat` | 每个 cgroup 已记账内核内存（kernel/slab/stack/pagetables/percpu/vmalloc 等） | 只覆盖 `__GFP_ACCOUNT` 等已记账部分；含子孙不能直接跨层相加 |
| `page_owner` | 每个 buddy 物理页的分配栈、order、pid/tgid、时间戳 | 需 `CONFIG_PAGE_OWNER` + `page_owner=on`，开销大；slab 页的栈是触发该 slab 页分配的栈，不代表页内每个对象 |
| slab shrinker debugfs | 哪些可回收子系统还有多少对象（`count`） | 需 debugfs；不是所有 cache；`scan` 会实际回收，属于破坏性操作，v1 不执行 |
| `kpageflags` / `kpagecount` / `kpagecgroup` | PFN 页类型、用户映射计数、memcg | 通常需 root；`REFERENCED`/`IDLE` 是 LRU 语义，不是 slab 对象访问热度；无 cache/调用栈 |
| eBPF kmem 账本 | 按调用点/栈/cache 的存活对象、字节、年龄、分配/释放速率、生命周期 | 稳定 `kmem:kmalloc` tracepoint 没有 cache 指针/名字；map/ringbuf 有容量和丢事件风险，指针复用会污染账本；不观察访问 |
| `kmemleak` | 未被指针引用的泄漏候选及分配栈 | 仅调试；变慢且受寄存器/栈中指针干扰；不是占用冷热工具 |
| perf/PMU 采样（PEBS/IBS/SPE） | 采样到的 load/store 地址 | 依赖 CPU/特权/`perf_event_paranoid`；是抽样证据，漏采≠冷；地址到 slab 对象归属脆弱 |

## 3. 为什么内核冷热不能照搬用户态 PTE A-bit

- **`page_idle`**：只覆盖 LRU/用户页/页缓存；对 SLAB 等非用户页标记会被忽略，永不报告 idle。
- **MGLRU**：只管理 LRU folio（匿名/文件/shmem），不覆盖 slab、vmalloc、percpu、页表、内核栈；它是回收策略，不是内核分配器观测接口。
- **DAMON `paddr`**：访问检查仍依赖页表 PTE Accessed bit（经 rmap/页表找到映射该 PFN 的页表并清位）；**没有用户 PTE 映射的内核内存不在范围**；即使某页被用户映射，也只反映用户 PTE 侧访问，不代表内核 direct-map 访问。
- **`/proc/kpageflags` 的 `REFERENCED`/`IDLE`**：不是 slab 对象访问热度；`kpagecount` 也不是内核访问次数。

更根本的原因是：slab 对象常打包在同一物理页，内核访问是任意 load/store；direct map 常用 2 MiB/1 GiB 大页；同一物理页还可能有 direct map / vmalloc 等多个内核虚拟别名。页级访问都难做准，对象级更难。

## 4. 访问检测方案对比

| 方案 | 能得到什么 | 代价与局限 | 置信度 |
| --- | --- | --- | --- |
| PMU 采样（数据地址） | 采样到的访问（热证据） | 需特权与 CPU 支持，漏采低频访问 | 热：中/高；冷：弱 |
| 自定义内核页表 PTE 扫描 + TLB flush | 页级 Accessed（若拆分大页并覆盖所有别名） | 需内核补丁/模块、内部 MM 符号、TLB shootdown，干扰系统 | 页级高、对象级低 |
| 对象级访问钩子 / 编译插桩 | 精确对象读写 | 重编译内核、运行时开销大 | 高但不可落地为通用工具 |
| 子系统语义探针（eBPF/ftrace 打点已知函数） | 特定路径访问代理 | 每个子系统单独开发验证，覆盖零散 | 中 |
| 分配/释放账本 + 年龄/churn | 存活时间、生命周期、churn | 不观察访问；有丢事件/覆盖风险 | 冷仅**低置信代理** |
| 受控 shrinker `scan` | 压力下实际可回收对象 | 有破坏性，只覆盖部分 cache | 只说明“当时可回收” |
| `page_idle` / MGLRU / DAMON `paddr` | 用户/LRU 页访问 | 不适用于无 PTE 内核内存 | 不适用 |

> 诚实结论：Linux 6.6 没有可直接依赖的「内核 slab 对象冷热」通用数据源。年龄长、churn 低只能标 `cold_candidate (confidence=low)`；要输出已证明的冷，必须有专用插桩或 PMU 采样加可靠地址归属，并做对照实验。

## 5. `kmem-hot` 一期 MVP

目标：只读采集内核内存来源，输出占用归因报告（JSON + Markdown）；可选消费 alloc/free JSONL 账本补充年龄与 churn。

```text
/proc/meminfo                     ┐
/proc/slabinfo + /sys/kernel/slab ├─ 占用归因：cache / caller / cgroup / vmalloc
/proc/vmallocinfo                 │
cgroup v2 memory.stat             │
shrinker debugfs count            ┘
                                  + 可选 ledger -> 年龄 / churn / 生命周期
                                  v
                         JSON + Markdown 报告
                         热/冷结论带 verdict + confidence
```

关键口径：

- 热/冷枚举只有 `unknown`、`cold_candidate (low)`，预留 `observed_hot/warm` 给未来真实访问证据；没有访问信号一律 `unknown`，不把年龄当上次访问时间。
- 排序维度分离：`by_occupancy`（slab 物理占用 + vmalloc）；ledger 分组按 `live_bytes`、可选 `stack`、`age_seconds.p50/p90` 排序；`by_cold_candidate` 只收录候选且保留置信度。
- 默认只读：不写 shrinker `scan`、不自动回收、不卸载、不修改内核参数；动作留给后续人工确认或显式 opt-in。
- `page_owner` 全量 dump 与 SLUB `alloc_calls` 很重，一期只检测可用性，不解析；真实 6.6 测试机的 eBPF 加载、丢事件率和开销待验证。

## 6. 后续验证方向

1. **轻量配置 vs 归因配置对照**：`slab_nomerge`、按 cache 的 `slub_debug=U`、`page_owner=on` 与生产配置对比开销和 cache 合并影响。
2. **地面真值实验**：构造已知访问模式的测试模块/负载（高频 stat 的 dentry、长期不用但保持引用的 slab 对象、vmalloc 缓冲、percpu 数据），分别对比 ledger 年龄误差、PMU 采样漏报率、内核 PTE 扫描开销。
3. **报告增强顺序**：可靠的 eBPF loader → 按需接入 `page_owner`/SLUB `alloc_calls` 栈 → 最后才考虑可选 PMU 采样与 `observed_hot`。

## 参考资料

- Linux 6.6 DAMON design（paddr 与 PTE Accessed bit）：<https://www.kernel.org/doc/html/v6.6/mm/damon/design.html>
- Linux 6.6 DAMON usage：<https://www.kernel.org/doc/html/v6.6/admin-guide/mm/damon/usage.html>
- Linux 6.6 Idle Page Tracking：<https://www.kernel.org/doc/html/v6.6/admin-guide/mm/idle_page_tracking.html>
- Linux 6.6 Multi-Gen LRU：<https://www.kernel.org/doc/html/v6.6/mm/multigen_lru.html>
- Linux 6.6 page_owner：<https://www.kernel.org/doc/html/v6.6/mm/page_owner.html>
- Linux 6.6 Shrinker debugfs：<https://www.kernel.org/doc/html/v6.6/admin-guide/mm/shrinker_debugfs.html>
- Linux 6.6 `/proc` 文档：<https://www.kernel.org/doc/html/v6.6/filesystems/proc.html>
- Linux 6.6 cgroup v2 memory.stat：<https://www.kernel.org/doc/html/v6.6/admin-guide/cgroup-v2.html>
- Linux 6.6 SLUB 调试：<https://www.kernel.org/doc/html/v6.6/mm/slub.html>
- Linux 6.6 kmem tracepoints：<https://www.kernel.org/doc/html/v6.6/trace/events-kmem.html>
- Linux 6.6 kmemleak：<https://www.kernel.org/doc/html/v6.6/dev-tools/kmemleak.html>
