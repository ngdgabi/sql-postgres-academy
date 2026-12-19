window.ACADEMY_GAMES = {
  "predict": [
    {
      "title": {
        "hu": "NULL vs 0°C átlagolás",
        "en": "NULL vs 0°C Average",
        "zh": "NULL 与 0°C 求平均"
      },
      "prompt": {
        "hu": "Mit ad vissza ez a PostgreSQL lekérdezés?",
        "en": "What does this PostgreSQL query output?",
        "zh": "这条 PostgreSQL 查询输出什么？"
      },
      "code": "SELECT AVG(v) FROM (VALUES (0), (-4), (NULL::int)) AS t(v);",
      "options": [
        {
          "hu": "-2.0 (a NULL kimarad, (0 + -4) / 2)",
          "en": "-2.0 (NULL ignored: (0 + -4) / 2)",
          "zh": "-2.0（忽略 NULL，(0 + -4) / 2）"
        },
        {
          "hu": "-1.33 (hárommal oszt)",
          "en": "-1.33 (divides by 3)",
          "zh": "-1.33（除以 3）"
        },
        {
          "hu": "NULL",
          "en": "NULL",
          "zh": "NULL"
        }
      ],
      "answer": 0,
      "explain": {
        "hu": "Az `AVG` kihagyja a `NULL`-t, de a valós `0`-t beleszámítja: `(0 + -4) / 2 = -2.0`.",
        "en": "`AVG` skips `NULL` while keeping genuine `0`: `(0 + -4) / 2 = -2.0`.",
        "zh": "`AVG` 忽略 `NULL` 但保留真实 `0`，结果为 `-2.0`。"
      }
    },
    {
      "title": {
        "hu": "DESC rendezés NULLS LAST nélkül",
        "en": "DESC Sort Without NULLS LAST",
        "zh": "不加 NULLS LAST 的降序排序"
      },
      "prompt": {
        "hu": "Melyik állomás kerül az 1. sorba PostgreSQL-ben?",
        "en": "Which station appears in Row 1 in PostgreSQL?",
        "zh": "PostgreSQL 中哪个站点会排在第 1 行？"
      },
      "code": "SELECT s FROM (VALUES ('Hill',-7),('Park',-2),('Lake',NULL::int)) t(s,c)\nORDER BY c DESC LIMIT 1;",
      "options": [
        {
          "hu": "Lake (mert DESC-nél a NULL kerül előre!)",
          "en": "Lake (Postgres puts NULL FIRST on DESC!)",
          "zh": "Lake（Postgres 降序默认 NULLS FIRST！）"
        },
        {
          "hu": "Park (-2)",
          "en": "Park (-2)",
          "zh": "Park (-2)"
        },
        {
          "hu": "Hill (-7)",
          "en": "Hill (-7)",
          "zh": "Hill (-7)"
        }
      ],
      "answer": 0,
      "explain": {
        "hu": "Klasszikus Postgres csapda! Mindig írd ki: `ORDER BY c DESC NULLS LAST`.",
        "en": "Classic Postgres gotcha! Always write `ORDER BY c DESC NULLS LAST`.",
        "zh": "经典 Postgres 陷阱！务必显式写 `ORDER BY c DESC NULLS LAST`。"
      }
    },
    {
      "title": {
        "hu": "DENSE_RANK holtverseny",
        "en": "DENSE_RANK on Ties",
        "zh": "DENSE_RANK 处理并列"
      },
      "prompt": {
        "hu": "Hány sort ad vissza `WHERE rnk = 1`, ha Hill=18, Park=18, Lake=12?",
        "en": "How many rows return for `WHERE rnk = 1` when Hill=18, Park=18, Lake=12?",
        "zh": "当 Hill=18、Park=18、Lake=12 时，`WHERE rnk = 1` 返回几行？"
      },
      "code": "DENSE_RANK() OVER (ORDER BY temp_c DESC NULLS LAST) AS rnk",
      "options": [
        {
          "hu": "2 sort (Hill és Park is 1. hely)",
          "en": "2 rows (both Hill and Park tie at rank 1)",
          "zh": "2 行（Hill 与 Park 并列第 1）"
        },
        {
          "hu": "1 sort (csak Hill)",
          "en": "1 row (only Hill)",
          "zh": "1 行（仅 Hill）"
        },
        {
          "hu": "3 sort",
          "en": "3 rows",
          "zh": "3 行"
        }
      ],
      "answer": 0,
      "explain": {
        "hu": "A `DENSE_RANK` minden holtversenyes csúcsértéket 1-es ranggal tart meg.",
        "en": "`DENSE_RANK` assigns rank 1 to every tied maximum.",
        "zh": "`DENSE_RANK` 会把所有并列最大值都评为第 1 名。"
      }
    }
  ],
  "builder": [
    {
      "title": {
        "hu": "Weather Capstone CTE összeállítása",
        "en": "Assemble the Weather Capstone CTE",
        "zh": "拼装气象站实战 CTE"
      },
      "correctLines": [
        "WITH active AS (SELECT station, temp_c FROM sensors WHERE temp_c IS NOT NULL),",
        "ranked AS (SELECT station, temp_c, DENSE_RANK() OVER (ORDER BY temp_c DESC) AS rnk FROM active)",
        "SELECT COALESCE(string_agg(station, ', '), 'NO_DATA') AS winners",
        "FROM ranked WHERE rnk = 1;"
      ],
      "scrambledOrder": [
        2,
        0,
        3,
        1
      ],
      "hint": {
        "hu": "Először a WITH szűrés, majd a rangsoroló CTE, végül a SELECT és a FROM WHERE.",
        "en": "Start with WITH filter, then ranking CTE, then SELECT and FROM WHERE.",
        "zh": "先写 WITH 过滤，再写排名 CTE，最后是 SELECT 与 FROM WHERE。"
      }
    },
    {
      "title": {
        "hu": "Skip-Locked Agent Job Claim",
        "en": "Skip-Locked Agent Job Claim",
        "zh": "Skip-Locked 智能体任务认领"
      },
      "correctLines": [
        "WITH next_job AS (",
        "  SELECT id FROM agent_jobs WHERE status = 'queued'",
        "  ORDER BY priority DESC FOR UPDATE SKIP LOCKED LIMIT 1",
        ") UPDATE agent_jobs j SET status = 'running' FROM next_job WHERE j.id = next_job.id;"
      ],
      "scrambledOrder": [
        3,
        1,
        0,
        2
      ],
      "hint": {
        "hu": "Nyisd a CTE-t, válaszd ki a sort SKIP LOCKED-del, majd zárd az UPDATE-tel.",
        "en": "Open the CTE, select with SKIP LOCKED, then finish with UPDATE.",
        "zh": "先开启 CTE，用 SKIP LOCKED 锁行，最后执行 UPDATE。"
      }
    }
  ],
  "arena": [
    {
      "title": {
        "hu": "EXPLAIN Arena — Melyik index gyorsítja a JSONB `@>` szűrőt?",
        "en": "EXPLAIN Arena — Which Index Accelerates JSONB `@>`?",
        "zh": "EXPLAIN 竞技场 — 哪种索引加速 JSONB `@>`？"
      },
      "prompt": {
        "hu": "A `WHERE payload @> '{\"tier\":\"pro\"}'` lekérdezés lassú Seq Scan-t futtat. Melyik indexet választod?",
        "en": "`WHERE payload @> '{\"tier\":\"pro\"}'` triggers a slow Seq Scan. Pick the right index.",
        "zh": "`WHERE payload @> '{\"tier\":\"pro\"}'` 触发慢全表扫描，应建哪种索引？"
      },
      "options": [
        {
          "hu": "CREATE INDEX CONCURRENTLY ON events USING GIN (payload jsonb_path_ops);",
          "en": "CREATE INDEX CONCURRENTLY ON events USING GIN (payload jsonb_path_ops);",
          "zh": "CREATE INDEX CONCURRENTLY ON events USING GIN (payload jsonb_path_ops);"
        },
        {
          "hu": "CREATE INDEX ON events USING BTREE (payload);",
          "en": "CREATE INDEX ON events USING BTREE (payload);",
          "zh": "CREATE INDEX ON events USING BTREE (payload);"
        },
        {
          "hu": "CREATE INDEX ON events USING HASH (payload);",
          "en": "CREATE INDEX ON events USING HASH (payload);",
          "zh": "CREATE INDEX ON events USING HASH (payload);"
        }
      ],
      "answer": 0,
      "explain": {
        "hu": "A `GIN (payload jsonb_path_ops)` kompakt és kifejezetten a `@>` tartalmazás-keresésre optimalizált!",
        "en": "`GIN (payload jsonb_path_ops)` is compact and tailor-made for `@>` containment queries.",
        "zh": "`GIN (payload jsonb_path_ops)` 体积紧凑，专为 `@>` 包含查询极致优化。"
      }
    },
    {
      "title": {
        "hu": "EXPLAIN Arena — Sémamigráció zár nélkül",
        "en": "EXPLAIN Arena — Lock-Safe Schema Migration",
        "zh": "EXPLAIN 竞技场 — 零阻塞加约束"
      },
      "prompt": {
        "hu": "50 milliós táblára kell új `CHECK` megszorítást tenni éles forgalom alatt. Mi a helyes út?",
        "en": "You need a new `CHECK` constraint on a 50M-row live table. Choose the zero-downtime path.",
        "zh": "需要在 5000 万行线上表新增 `CHECK` 约束，选出零停机方案。"
      },
      "options": [
        {
          "hu": "ADD CONSTRAINT ... NOT VALID, majd külön VALIDATE CONSTRAINT",
          "en": "ADD CONSTRAINT ... NOT VALID, then VALIDATE CONSTRAINT",
          "zh": "先 ADD CONSTRAINT ... NOT VALID，再单独 VALIDATE CONSTRAINT"
        },
        {
          "hu": "Közvetlen ADD CONSTRAINT lock_timeout nélkül",
          "en": "Direct ADD CONSTRAINT with no lock_timeout",
          "zh": "直接 ADD CONSTRAINT 不设超时"
        },
        {
          "hu": "Tábla átmásolása kézzel",
          "en": "Manual table copy",
          "zh": "手工复制整表"
        }
      ],
      "answer": 0,
      "explain": {
        "hu": "A kétlépéses `NOT VALID` + `VALIDATE` minta elkerüli a hosszú exkluzív zárat.",
        "en": "Two-phase `NOT VALID` + `VALIDATE` avoids blocking live traffic.",
        "zh": "两阶段验证彻底避免长排他锁阻塞业务。"
      }
    }
  ],
  "agentRouter": [
    {
      "title": {
        "hu": "Ágens Router — Hibrid RAG vagy sima SQL?",
        "en": "Agent Router — Hybrid RAG vs Plain SQL?",
        "zh": "智能体路由 — 混合 RAG 还是标准 SQL？"
      },
      "scenario": {
        "hu": "A felhasználó egy pontos hibakódot (`ERR_PG_42703`) és hozzá tartozó fogalmi magyarázatot keres a tudásbázisban.",
        "en": "A user searches for an exact error code (`ERR_PG_42703`) plus conceptual recovery advice in the docs.",
        "zh": "用户在知识库中同时搜索精确错误码 `ERR_PG_42703` 及概念性恢复建议。"
      },
      "options": [
        {
          "hu": "Hibrid RRF (`tsvector` + `pgvector` HNSW)",
          "en": "Hybrid RRF (`tsvector` + `pgvector` HNSW)",
          "zh": "混合 RRF（`tsvector` + `pgvector` HNSW）"
        },
        {
          "hu": "Csak vektoros keresés",
          "en": "Vector-only search",
          "zh": "仅纯向量检索"
        },
        {
          "hu": "Teljes tábla LIKE '%...%'",
          "en": "Full-table LIKE '%...%'",
          "zh": "全表 LIKE 扫描"
        }
      ],
      "answer": 0,
      "explain": {
        "hu": "A `tsvector` pontosan elkapja az `ERR_PG_42703` kódot, a `pgvector` pedig a szemantikus megoldásokat.",
        "en": "`tsvector` nails exact codes while `pgvector` retrieves conceptual guidance.",
        "zh": "`tsvector` 精确锁定错误码，`pgvector` 召回语义解释。"
      }
    },
    {
      "title": {
        "hu": "Ágens Router — Multi-tenant védelem",
        "en": "Agent Router — Multi-Tenant Protection",
        "zh": "智能体路由 — 多租户安全隔离"
      },
      "scenario": {
        "hu": "Több vállalati ügyfél kérdezhet le SQL-ágensen keresztül ugyanabban a PostgreSQL klaszterben.",
        "en": "Multiple enterprise tenants run an AI SQL assistant against one shared PostgreSQL cluster.",
        "zh": "多家企业客户共用同一套 PostgreSQL 集群运行 AI SQL 助手。"
      },
      "options": [
        {
          "hu": "FORCE RLS + `SET LOCAL app.tenant_id` + `security_invoker` nézetek",
          "en": "FORCE RLS + `SET LOCAL app.tenant_id` + `security_invoker` views",
          "zh": "FORCE RLS + `SET LOCAL app.tenant_id` + `security_invoker` 视图"
        },
        {
          "hu": "Promptban megkérni az LLM-et, hogy tegyen WHERE-t",
          "en": "Ask the LLM in the system prompt to add WHERE",
          "zh": "只在系统提示词里叮嘱 LLM 加 WHERE"
        },
        {
          "hu": "Superuser kapcsolat",
          "en": "Connect as superuser",
          "zh": "使用超级用户连接"
        }
      ],
      "answer": 0,
      "explain": {
        "hu": "A biztonságot sosem a promptra bízzuk — a PostgreSQL RLS motor kényszeríti ki.",
        "en": "Never rely on prompts for tenant isolation — enforce it inside PostgreSQL RLS.",
        "zh": "租户隔离绝不能依赖提示词，必须交由 PostgreSQL RLS 引擎强制执行。"
      }
    }
  ],
  "mcpLab": [
    {
      "title": {
        "hu": "MCP Biztonsági Lab — SQL Injection & DoS védelem",
        "en": "MCP Safety Lab — SQL Injection & DoS Defense",
        "zh": "MCP 安全实验 — 防 SQL 注入与拒绝服务"
      },
      "prompt": {
        "hu": "Egy MCP eszköz futtatja a felhasználó analitikai SQL lekérdezését. Melyik védvonal KÖTELEZŐ?",
        "en": "An MCP tool runs analytics SQL for an agent. Which defense stack is mandatory?",
        "zh": "MCP 工具代表智能体执行分析 SQL，哪套防御组合是强制的？"
      },
      "options": [
        {
          "hu": "Read-only role + `BEGIN READ ONLY` + `statement_timeout` + `temp_file_limit` + külső `LIMIT`",
          "en": "Read-only role + `BEGIN READ ONLY` + `statement_timeout` + `temp_file_limit` + outer `LIMIT`",
          "zh": "只读角色 + 只读事务 + 超时 + 临时磁盘上限 + 外层 `LIMIT`"
        },
        {
          "hu": "Csak regex, ami tiltja a `DROP` szót",
          "en": "Only a regex blocking the word `DROP`",
          "zh": "仅用正则屏蔽 `DROP` 关键字"
        },
        {
          "hu": "Nincs szükség korlátra belső hálón",
          "en": "No guardrails needed on internal networks",
          "zh": "内网无需任何限制"
        }
      ],
      "answer": 0,
      "explain": {
        "hu": "A regex könnyen kijátszható; az adatbázis-szintű jogok, read-only tranzakció és erőforrás-kvóták adják a valódi védelmet.",
        "en": "Regex denylists are trivial to bypass; engine-level roles, READ ONLY transactions, and resource caps provide real security.",
        "zh": "正则黑名单极易绕过，引擎级只读角色、只读事务与资源配额才是真正防线。"
      }
    }
  ]
};
