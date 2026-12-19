window.ACADEMY_BLUEPRINTS = [
  {
    "id": "bp-1-mcp-readonly",
    "tag": "MCP SERVER",
    "tier": "free",
    "title": {
      "hu": "Zero-Trust Read-Only PostgreSQL MCP Szerver",
      "en": "Zero-Trust Read-Only PostgreSQL MCP Server",
      "zh": "零信任只读 PostgreSQL MCP 服务器"
    },
    "summary": {
      "hu": "EXPLAIN költségkapuval, RLS bérlő-izolációval és 2 másodperces timeouttal védett MCP SQL szerver.",
      "en": "Hardened MCP SQL tool with EXPLAIN cost gate, RLS tenant isolation, and 2s timeout.",
      "zh": "内置 EXPLAIN 成本门禁、RLS 租户隔离与 2 秒超时的加固型 MCP SQL 服务。"
    },
    "manifest": "-- schema.sql (PostgreSQL 17)\nCREATE ROLE mcp_reader LOGIN PASSWORD 'vault_managed';\nALTER ROLE mcp_reader SET default_transaction_read_only = on;\nALTER ROLE mcp_reader SET statement_timeout = '2000ms';\nALTER ROLE mcp_reader SET temp_file_limit = '32MB';\nGRANT USAGE ON SCHEMA public TO mcp_reader;\nGRANT SELECT ON v_tenant_weather TO mcp_reader;",
    "code": "-- rag_search.sql — Safe MCP query envelope\nBEGIN TRANSACTION READ ONLY;\nSET LOCAL app.tenant_id = $1;\nSET LOCAL statement_timeout = '2000ms';\n\n-- 1) Pre-flight EXPLAIN (FORMAT JSON) check in MCP host (reject if Total Cost > 50000)\n-- 2) Bounded execution:\nSELECT * FROM (\n  SELECT station_code, temp_c, recorded_at\n  FROM v_tenant_weather\n  ORDER BY temp_c DESC NULLS LAST\n) AS q LIMIT 100;\nCOMMIT;",
    "agentsMd": "# AGENTS.md — PostgreSQL 17 Rules\n- Never connect as superuser; always use `mcp_reader`.\n- Every DESC sort on nullable columns MUST include `NULLS LAST`.\n- Never coerce missing sensor readings (`NULL`) to `0`.\n- Verify migrations with: `psql -f migrations.sql && pg_prove`.",
    "flow": {
      "hu": [
        "1. MCP kliens JSON-RPC kérést küld tenant_id + SQL-lel",
        "2. BEGIN READ ONLY + SET LOCAL app.tenant_id + timeout",
        "3. EXPLAIN (FORMAT JSON) ellenőrzi a költségkeretet (< 50 000)",
        "4. Külső LIMIT 100 keretben fut le, determinisztikus JSON választ ad"
      ],
      "en": [
        "1. MCP client sends JSON-RPC call with tenant_id + query",
        "2. BEGIN READ ONLY + SET LOCAL app.tenant_id + resource caps",
        "3. EXPLAIN (FORMAT JSON) verifies plan cost (< 50,000)",
        "4. Executes under outer LIMIT 100 and returns typed JSON"
      ],
      "zh": [
        "1. MCP 客户端提交含 tenant_id 与 SQL 的 JSON-RPC 请求",
        "2. 开启 READ ONLY 事务并设置租户上下文与资源配额",
        "3. EXPLAIN (FORMAT JSON) 预检执行计划成本 (< 50,000)",
        "4. 外层 LIMIT 100 安全执行并返回结构化 JSON"
      ]
    }
  },
  {
    "id": "bp-2-hybrid-rag",
    "tag": "HYBRID RAG",
    "tier": "free",
    "title": {
      "hu": "Hibrid pgvector + tsvector RRF Tudásmotor",
      "en": "Hybrid pgvector + tsvector RRF Retrieval Engine",
      "zh": "混合 pgvector + tsvector RRF 检索引擎"
    },
    "summary": {
      "hu": "Szemantikus HNSW + pontos kulcsszavas keresés egyetlen ACID adatbázisban, 0 külső vektor-szolgáltatással.",
      "en": "Semantic HNSW + exact lexical search fused with RRF inside a single ACID PostgreSQL instance.",
      "zh": "单套 ACID PostgreSQL 内融合 HNSW 语义检索与词法检索，零外部向量库。"
    },
    "manifest": "-- schema.sql\nCREATE EXTENSION IF NOT EXISTS vector;\nCREATE TABLE kb_docs (\n  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,\n  tenant_id UUID NOT NULL,\n  title TEXT NOT NULL,\n  body TEXT NOT NULL,\n  fts tsvector GENERATED ALWAYS AS (to_tsvector('english', title || ' ' || body)) STORED,\n  embedding vector(1536) NOT NULL\n);\nCREATE INDEX ON kb_docs USING GIN (fts);\nCREATE INDEX ON kb_docs USING hnsw (embedding vector_cosine_ops);",
    "code": "-- rag_search.sql\nWITH sem AS (\n  SELECT id, ROW_NUMBER() OVER (ORDER BY embedding <=> $1) AS r\n  FROM kb_docs ORDER BY embedding <=> $1 LIMIT 20\n), lex AS (\n  SELECT id, ROW_NUMBER() OVER (ORDER BY ts_rank(fts, websearch_to_tsquery($2)) DESC) AS r\n  FROM kb_docs WHERE fts @@ websearch_to_tsquery($2) LIMIT 20\n)\nSELECT d.id, d.title,\n       COALESCE(1.0/(60+sem.r),0) + COALESCE(1.0/(60+lex.r),0) AS rrf\nFROM sem FULL OUTER JOIN lex ON sem.id = lex.id\nJOIN kb_docs d ON d.id = COALESCE(sem.id, lex.id)\nORDER BY rrf DESC LIMIT 5;",
    "agentsMd": "# AGENTS.md — Hybrid RAG Contract\n- Always run `SET LOCAL hnsw.iterative_scan = relaxed_order` when combining vector search with RLS.\n- Keep `fts` as a STORED generated column so lexical index never drifts.\n- Cite returned `kb_docs.id` in every grounded agent answer.",
    "flow": {
      "hu": [
        "1. Dokumentum beszúrása → fts automatikusan generálódik",
        "2. Kérdés beágyazása ($1) + websearch szöveg ($2)",
        "3. HNSW szemantikus + GIN kulcsszavas top-20",
        "4. FULL OUTER JOIN RRF fúzió → Top 5 hitelesített forrás"
      ],
      "en": [
        "1. Insert doc → generated `fts` column updates automatically",
        "2. Embed query ($1) + pass raw text ($2)",
        "3. Fetch top-20 semantic (HNSW) and top-20 lexical (GIN)",
        "4. Fuse via FULL OUTER JOIN RRF → Top 5 grounded citations"
      ],
      "zh": [
        "1. 写入文档，持久化生成列 `fts` 自动同步",
        "2. 传入查询向量 ($1) 与原始文本 ($2)",
        "3. 并行召回 HNSW 语义 Top-20 与 GIN 词法 Top-20",
        "4. FULL OUTER JOIN RRF 融合输出 Top-5 可溯源片段"
      ]
    }
  },
  {
    "id": "bp-3-skip-locked-swarm",
    "tag": "MULTI-AGENT QUEUE",
    "tier": "free",
    "title": {
      "hu": "PostgreSQL Multi-Agent Munkasor (SKIP LOCKED)",
      "en": "PostgreSQL Multi-Agent Job Swarm (SKIP LOCKED)",
      "zh": "PostgreSQL 多智能体无锁争用任务队列"
    },
    "summary": {
      "hu": "Hibatűrő, lease-alapú feladat-kiosztás és ReAct lépésnapló Redis vagy RabbitMQ nélkül.",
      "en": "Fault-tolerant lease-based task claiming and ReAct ledger with zero extra broker.",
      "zh": "无需 Redis/RabbitMQ 的租约制多智能体任务认领与 ReAct 账本。"
    },
    "manifest": "-- schema.sql\nCREATE TABLE agent_jobs (\n  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,\n  status TEXT NOT NULL DEFAULT 'queued' CHECK (status IN ('queued','running','done','failed')),\n  priority SMALLINT NOT NULL DEFAULT 0,\n  attempts SMALLINT NOT NULL DEFAULT 0,\n  lease_until TIMESTAMPTZ,\n  payload JSONB NOT NULL,\n  created_at TIMESTAMPTZ NOT NULL DEFAULT now()\n);\nCREATE INDEX idx_jobs_queued ON agent_jobs (priority DESC, created_at) WHERE status = 'queued';",
    "code": "-- rag_search.sql (worker_claim.sql)\nWITH claimed AS (\n  SELECT id FROM agent_jobs\n  WHERE (status = 'queued' OR (status = 'running' AND lease_until < now()))\n    AND attempts < 3\n  ORDER BY priority DESC, created_at ASC\n  FOR UPDATE SKIP LOCKED\n  LIMIT 1\n)\nUPDATE agent_jobs j\nSET status = 'running', attempts = attempts + 1, lease_until = now() + INTERVAL '45s'\nFROM claimed WHERE j.id = claimed.id\nRETURNING j.id, j.payload, j.attempts;",
    "agentsMd": "# AGENTS.md — Queue Workers\n- Always claim jobs via `FOR UPDATE SKIP LOCKED`.\n- Renew `lease_until` every 20s on long LLM calls.\n- Cap retries at `attempts < 3` and route failures to dead-letter review.",
    "flow": {
      "hu": [
        "1. Planner ágens feladatokat szúr be `queued` státusszal",
        "2. N worker párhuzamosan futtatja a SKIP LOCKED claim-et",
        "3. Összeomlás esetén 45 mp után automatikus lease visszavétel",
        "4. Eredmények atomi COMMIT-tal kerülnek a ReAct naplóba"
      ],
      "en": [
        "1. Planner inserts tasks with `queued` status",
        "2. N workers claim tasks concurrently via SKIP LOCKED",
        "3. Crashed workers auto-reclaim after 45s lease expiry",
        "4. Results commit atomically into the ReAct ledger"
      ],
      "zh": [
        "1. 规划智能体写入 `queued` 任务",
        "2. N 个工作节点并发通过 SKIP LOCKED 认领",
        "3. 节点崩溃后 45 秒租约过期自动回收",
        "4. 执行结果原子提交至 ReAct 账本"
      ]
    }
  },
  {
    "id": "bp-4-pro-self-healing-ddl",
    "tag": "PRO · SELF-HEALING",
    "tier": "pro",
    "title": {
      "hu": "[PRO] Önjavító Zero-Downtime Migrációs Ágens",
      "en": "[PRO] Self-Healing Zero-Downtime Migration Agent",
      "zh": "[PRO] 自修复零停机数据库迁移智能体"
    },
    "summary": {
      "hu": "Tranzakcionális DDL dry-run, `lock_timeout` ellenőrzés és `pg_prove` tesztkapu minden PR-hez.",
      "en": "Transactional DDL dry-run, `lock_timeout` linting, and automated `pg_prove` verification gate.",
      "zh": "事务型 DDL 预演、`lock_timeout` 静态检查与 `pg_prove` 自动化回归门禁。"
    },
    "manifest": "-- schema.sql — Migration Guard Policy\n-- Every migration file MUST:\n-- 1) SET lock_timeout = '2s';\n-- 2) Use CONCURRENTLY for indexes\n-- 3) Use NOT VALID + VALIDATE for CHECK/FK on existing tables\n-- 4) Pass pg_prove -d testdb tests/*.sql",
    "code": "-- rag_search.sql (dry_run_verify.sql)\nBEGIN;\n  SET LOCAL lock_timeout = '2s';\n  -- Apply generated migration:\n  ALTER TABLE weather_readings ADD CONSTRAINT chk_valid_temp CHECK (temp_c BETWEEN -90 AND 65) NOT VALID;\n  -- Verify via pgTAP:\n  SELECT plan(1);\n  SELECT col_is_null('weather_readings', 'temp_c', 'temp_c allows NULL for offline sensors');\n  SELECT * FROM finish();\nROLLBACK;",
    "agentsMd": "# AGENTS.md — Self-Healing DDL Loop\n- Run every migration inside `BEGIN ... ROLLBACK` dry-run first.\n- Feed exact PostgreSQL `SQLSTATE` back to the coder agent on failure.\n- Block merge until `pg_prove` reports 0 failures.",
    "flow": {
      "hu": [
        "1. Ágens zero-downtime DDL migrációt generál",
        "2. Tranzakcionális dry-run + pgTAP teszt futtatás",
        "3. Hiba esetén SQLSTATE visszajelzés → automatikus javítás",
        "4. Zöld `pg_prove` + restore point után biztonságos deploy"
      ],
      "en": [
        "1. Agent drafts zero-downtime DDL migration",
        "2. Transactional dry-run + pgTAP verification executes",
        "3. Any SQLSTATE error loops back for automatic patch",
        "4. Green `pg_prove` + restore point clears production deploy"
      ],
      "zh": [
        "1. 智能体生成零停机 DDL 迁移脚本",
        "2. 执行事务型预演与 pgTAP 单元测试",
        "3. 捕获 SQLSTATE 错误码自动回传修复",
        "4. `pg_prove` 全绿并建还原点后安全上线"
      ]
    }
  },
  {
    "id": "bp-5-pro-repo-auditor",
    "tag": "PRO · REPO AUDITOR",
    "tier": "pro",
    "title": {
      "hu": "[PRO] Autonóm PostgreSQL Repo & Séma Auditor",
      "en": "[PRO] Autonomous PostgreSQL Schema & Repo Auditor",
      "zh": "[PRO] 自主 PostgreSQL 仓库与全库模式审计器"
    },
    "summary": {
      "hu": "Automatikus katalógus-audit: index nélküli FK-k, RLS hiányosságok, unused indexek és bloat jelentés.",
      "en": "Automated catalog audit flagging unindexed FKs, missing RLS, unused indexes, and bloat.",
      "zh": "全自动目录审计：揪出无索引外键、缺失 RLS、闲置索引与表膨胀。"
    },
    "manifest": "-- schema.sql — Auditor Output Ledger\nCREATE TABLE audit_findings (\n  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,\n  run_at TIMESTAMPTZ NOT NULL DEFAULT now(),\n  severity TEXT NOT NULL CHECK (severity IN ('CRITICAL','WARN','INFO')),\n  category TEXT NOT NULL,\n  object_name TEXT NOT NULL,\n  remediation_sql TEXT NOT NULL\n);",
    "code": "-- rag_search.sql (repo_audit.sql)\nSELECT 'CRITICAL' AS severity, 'MISSING_RLS' AS category, c.relname AS object_name,\n       format('ALTER TABLE %I ENABLE ROW LEVEL SECURITY;', c.relname) AS remediation_sql\nFROM pg_class c\nJOIN pg_attribute a ON a.attrelid = c.oid AND a.attname = 'tenant_id'\nWHERE c.relnamespace = 'public'::regnamespace AND c.relkind = 'r' AND NOT c.relrowsecurity\nUNION ALL\nSELECT 'WARN', 'UNUSED_INDEX', indexrelname,\n       format('DROP INDEX CONCURRENTLY %I;', indexrelname)\nFROM pg_stat_user_indexes WHERE idx_scan = 0 AND indexrelname NOT LIKE '%_pkey';",
    "agentsMd": "# AGENTS.md — Autonomous Repo Auditor\n- Run nightly against staging/replica via `mcp_reader`.\n- Emit ready-to-review `CONCURRENTLY` remediation SQL for every finding.\n- Validate every proposed fix with `psql -f migrations.sql && pg_prove`.",
    "flow": {
      "hu": [
        "1. Katalógus-audit futtatása read-only replikán",
        "2. CRITICAL (RLS hiány) és WARN (index) találatok rangsorolása",
        "3. Automatikus `format('%I')` javító SQL generálás",
        "4. PR nyitása `pg_prove` igazolással"
      ],
      "en": [
        "1. Execute catalog audit on read-only replica",
        "2. Rank CRITICAL (missing RLS) and WARN (unused index) findings",
        "3. Generate safe `format('%I')` remediation SQL",
        "4. Open verified PR gated by `pg_prove`"
      ],
      "zh": [
        "1. 在只读副本运行系统目录全面审计",
        "2. 分级汇总高危（缺失 RLS）与告警（冗余索引）",
        "3. 使用 `format('%I')` 安全生成修复 SQL",
        "4. 携带 `pg_prove` 验证报告自动提 PR"
      ]
    }
  }
];
