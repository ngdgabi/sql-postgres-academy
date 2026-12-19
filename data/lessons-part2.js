window.ACADEMY_LESSONS_PART2 = [
  {
    "id": "28-triggers-audit",
    "num": 28,
    "track": "production",
    "tier": "free",
    "title": {
      "hu": "Triggerek és megmásíthatatlan audit napló",
      "en": "Triggers & Immutable Audit Logs",
      "zh": "触发器与不可篡改审计日志"
    },
    "summary": {
      "hu": "Rögzíts minden módosítást automatikusan `BEFORE`/`AFTER` triggerrel és JSONB diff-fel.",
      "en": "Capture every table mutation automatically into an append-only JSONB audit trail.",
      "zh": "通过 `AFTER` 触发器将所有数据变更自动写入只增不改的 JSONB 审计表。"
    },
    "agenticNote": {
      "hu": "Ha egy AI ágens adatot módosít, az adatbázis-szintű audit trigger független, megkerülhetetlen nyomot hagy.",
      "en": "Database-level audit triggers create tamper-proof logs of every AI agent mutation.",
      "zh": "数据库级审计触发器为每一次智能体写操作留下不可绕过的证据链。"
    },
    "code": "CREATE OR REPLACE FUNCTION audit_row_change() RETURNS trigger LANGUAGE plpgsql AS $$\nBEGIN\n  INSERT INTO audit_log(tbl, op, old_row, new_row, actor)\n  VALUES (TG_TABLE_NAME, TG_OP, to_jsonb(OLD), to_jsonb(NEW), current_user);\n  RETURN COALESCE(NEW, OLD);\nEND;\n$$;\nCREATE TRIGGER trg_stations_audit\nAFTER INSERT OR UPDATE OR DELETE ON stations\nFOR EACH ROW EXECUTE FUNCTION audit_row_change();",
    "steps": [
      {
        "line": 3,
        "state": [
          {
            "k": "TG_OP",
            "v": "UPDATE"
          },
          {
            "k": "actor",
            "v": "agent_writer"
          }
        ],
        "out": [],
        "explain": {
          "hu": "A `to_jsonb(OLD)` és `to_jsonb(NEW)` pontosan megőrzi a változás előtti és utáni állapotot.",
          "en": "`to_jsonb(OLD)` and `to_jsonb(NEW)` snapshot exact before/after states automatically.",
          "zh": "`to_jsonb(OLD)` 与 `to_jsonb(NEW)` 自动保存变更前后完整快照。"
        }
      },
      {
        "line": 8,
        "state": [
          {
            "k": "trigger",
            "v": "AFTER INSERT/UPDATE/DELETE"
          }
        ],
        "out": [
          "CREATE TRIGGER"
        ],
        "explain": {
          "hu": "Az `AFTER` trigger csak akkor fut le, ha minden constraint sikeresen teljesült.",
          "en": "An `AFTER` trigger fires only once constraints pass, keeping the audit trail truthful.",
          "zh": "`AFTER` 触发器在所有约束通过后才记录，保证审计日志真实准确。"
        }
      }
    ],
    "quiz": {
      "q": {
        "hu": "Melyik speciális változó tartalmazza a triggerben a művelet típusát (`INSERT`, `UPDATE`, `DELETE`)?",
        "en": "Which special PL/pgSQL variable holds the triggering operation (`INSERT`, `UPDATE`, `DELETE`)?",
        "zh": "PL/pgSQL 触发器中哪个内置变量保存操作类型？"
      },
      "opts": [
        {
          "hu": "TG_OP",
          "en": "TG_OP",
          "zh": "TG_OP"
        },
        {
          "hu": "SQL_CMD",
          "en": "SQL_CMD",
          "zh": "SQL_CMD"
        },
        {
          "hu": "ACTION_TYPE",
          "en": "ACTION_TYPE",
          "zh": "ACTION_TYPE"
        }
      ],
      "ans": 0,
      "exp": {
        "hu": "A `TG_OP` és a `TG_TABLE_NAME` beépített trigger kontextus-változók.",
        "en": "`TG_OP` and `TG_TABLE_NAME` are built-in PL/pgSQL trigger context variables.",
        "zh": "`TG_OP` 与 `TG_TABLE_NAME` 是内置触发器上下文变量。"
      }
    }
  },
  {
    "id": "29-row-level-security",
    "num": 29,
    "track": "production",
    "tier": "free",
    "title": {
      "hu": "Row-Level Security (RLS) multi-tenant izolációhoz",
      "en": "Row-Level Security (RLS) for Multi-Tenant Isolation",
      "zh": "行级安全策略（RLS）实现多租户隔离"
    },
    "summary": {
      "hu": "Kényszeríts ki bérlő-szintű adatelkülönítést közvetlenül a PostgreSQL motorban.",
      "en": "Enforce tenant isolation inside the PostgreSQL engine so cross-tenant leaks become impossible.",
      "zh": "在 PostgreSQL 引擎内部强制执行租户隔离，彻底杜绝跨租户越权泄露。"
    },
    "agenticNote": {
      "hu": "Prompt injection esetén sem tud egy ágens más ügyfél soraihoz hozzáférni, ha a kapcsolat `SET LOCAL app.tenant_id`-val és RLS-sel fut!",
      "en": "Even under prompt injection, an agent cannot read another tenant's rows when PostgreSQL enforces RLS!",
      "zh": "即便遭遇提示词注入，开启 RLS 后智能体也绝对无法读取其他租户的数据行！"
    },
    "code": "ALTER TABLE documents ENABLE ROW LEVEL SECURITY;\nALTER TABLE documents FORCE ROW LEVEL SECURITY;\n\nCREATE POLICY tenant_isolation ON documents\n  USING (tenant_id = current_setting('app.tenant_id', true)::uuid);\n\n-- Per request inside transaction:\nSET LOCAL app.tenant_id = '9b1deb4d-3b7d-4bad-9bdd-2b0d7b3dcb6d';",
    "steps": [
      {
        "line": 1,
        "state": [
          {
            "k": "rls",
            "v": "ENABLED + FORCED"
          }
        ],
        "out": [],
        "explain": {
          "hu": "A `FORCE ROW LEVEL SECURITY` még a tábla tulajdonosára is érvényesíti a szabályt.",
          "en": "`FORCE ROW LEVEL SECURITY` applies policies even to the table owner.",
          "zh": "`FORCE ROW LEVEL SECURITY` 连表所有者也一并受策略约束。"
        }
      },
      {
        "line": 4,
        "state": [
          {
            "k": "policy",
            "v": "tenant_id = app.tenant_id"
          }
        ],
        "out": [],
        "explain": {
          "hu": "A `current_setting(..., true)` biztonságosan NULL-t ad beállítatlan változó esetén (0 sor látható).",
          "en": "`current_setting(..., true)` safely yields NULL if unset, failing closed with zero visible rows.",
          "zh": "`current_setting(..., true)` 未设置时返回 NULL，遵循默认拒绝原则（返回 0 行）。"
        }
      },
      {
        "line": 7,
        "state": [
          {
            "k": "scope",
            "v": "SET LOCAL (tx-scoped)"
          }
        ],
        "out": [
          "SET"
        ],
        "explain": {
          "hu": "A `SET LOCAL` a tranzakció végén automatikusan törlődik — tökéletes connection pool (PgBouncer) mellett!",
          "en": "`SET LOCAL` resets automatically at transaction end, making it safe with connection poolers like PgBouncer.",
          "zh": "`SET LOCAL` 随事务结束自动清空，完美兼容 PgBouncer 连接池！"
        }
      }
    ],
    "quiz": {
      "q": {
        "hu": "Miért kötelező `SET LOCAL`-t használni `SET` helyett connection pool (PgBouncer) esetén?",
        "en": "Why must you use `SET LOCAL` instead of session-wide `SET` with a connection pooler?",
        "zh": "使用连接池时为何必须用 `SET LOCAL` 而非会话级 `SET`？"
      },
      "opts": [
        {
          "hu": "Mert a tranzakció végén automatikusan törlődik, nem szivárog át a következő bérlőhöz",
          "en": "It resets at transaction end so tenant context never leaks to the next pooled request",
          "zh": "事务结束即自动清除，防止租户上下文泄露给下一个复用连接"
        },
        {
          "hu": "Mert gyorsabb a hálózaton",
          "en": "Faster over TCP",
          "zh": "网络传输更快"
        },
        {
          "hu": "Mert a SET elavult",
          "en": "SET is deprecated",
          "zh": "SET 已废弃"
        }
      ],
      "ans": 0,
      "exp": {
        "hu": "A session-szintű `SET` megmaradna az újrahasznosított kapcsolaton és súlyos adatszivárgást okozna.",
        "en": "Session-level `SET` persists across pooled connections and risks catastrophic cross-tenant leakage.",
        "zh": "会话级 `SET` 会残留在复用连接中，引发严重的跨租户数据泄露。"
      }
    }
  },
  {
    "id": "30-roles-least-privilege",
    "num": 30,
    "track": "production",
    "tier": "free",
    "title": {
      "hu": "Szerepkörök, legkisebb jogosultság és csak-olvasó ágens user",
      "en": "Roles, Least Privilege & Read-Only Agent Users",
      "zh": "角色权限、最小特权与只读智能体账号"
    },
    "summary": {
      "hu": "Hozd létre az elszigetelt `agent_reader` szerepkört `statement_timeout`-tal és szigorú sémajogokkal.",
      "en": "Provision a dedicated `agent_reader` role with strict schema grants and a hard `statement_timeout`.",
      "zh": "创建专属只读角色 `agent_reader`，配置严格表权限与强制超时上限。"
    },
    "agenticNote": {
      "hu": "A biztonságos MCP adatbázis-szerverek SOHA nem csatlakoznak `postgres` superuserként — dedikált `agent_reader` role-t használnak.",
      "en": "Production MCP database servers NEVER connect as `postgres` superuser — always bind a locked-down role.",
      "zh": "生产级 MCP 数据库服务器绝不使用 `postgres` 超级用户，必须绑定最小权限角色。"
    },
    "code": "CREATE ROLE agent_reader LOGIN PASSWORD 'rotate_via_vault';\nREVOKE ALL ON SCHEMA public FROM PUBLIC;\nGRANT USAGE ON SCHEMA public TO agent_reader;\nGRANT SELECT ON TABLE stations, weather_readings TO agent_reader;\nALTER ROLE agent_reader SET statement_timeout = '3000ms';\nALTER ROLE agent_reader SET default_transaction_read_only = on;",
    "steps": [
      {
        "line": 3,
        "state": [
          {
            "k": "grants",
            "v": "SELECT only on 2 tables"
          }
        ],
        "out": [],
        "explain": {
          "hu": "Az ágens csak a kifejezetten engedélyezett táblákat láthatja — semmi DROP, DELETE vagy titkos tábla.",
          "en": "The agent can only read explicitly whitelisted tables — zero DROP, DELETE, or secrets access.",
          "zh": "智能体仅能查询白名单表，无法执行删除或访问密钥表。"
        }
      },
      {
        "line": 4,
        "state": [
          {
            "k": "timeout",
            "v": "3000ms"
          },
          {
            "k": "readonly",
            "v": "ON"
          }
        ],
        "out": [
          "ALTER ROLE",
          "ALTER ROLE"
        ],
        "explain": {
          "hu": "A 3 másodperces `statement_timeout` megvédi a szervert a véletlen karteziánus szorzatoktól.",
          "en": "A 3s `statement_timeout` protects your cluster from runaway Cartesian joins.",
          "zh": "3 秒 `statement_timeout` 防止智能体误写笛卡尔积拖垮集群。"
        }
      }
    ],
    "quiz": {
      "q": {
        "hu": "Mit akadályoz meg az `ALTER ROLE agent_reader SET default_transaction_read_only = on`?",
        "en": "What does `default_transaction_read_only = on` enforce for a role?",
        "zh": "`default_transaction_read_only = on` 为角色强制执行什么约束？"
      },
      "opts": [
        {
          "hu": "Minden tranzakció alapból csak olvasható, elutasítja az írásokat",
          "en": "Every transaction defaults to read-only, rejecting writes",
          "zh": "所有事务默认只读，拒绝写入操作"
        },
        {
          "hu": "Letiltja a SELECT-et",
          "en": "Disables SELECT",
          "zh": "禁用 SELECT"
        },
        {
          "hu": "Titkosítja a jelszót",
          "en": "Encrypts passwords",
          "zh": "加密密码"
        }
      ],
      "ans": 0,
      "exp": {
        "hu": "A szerepkör-szintű read-only + timeout kettős védelmet ad az LLM-által generált SQL-ekkel szemben.",
        "en": "Role-level read-only plus statement_timeout builds defense-in-depth for LLM-generated SQL.",
        "zh": "角色级只读加超时限制，为大模型生成的 SQL 建立纵深防御。"
      }
    }
  },
  {
    "id": "31-listen-notify",
    "num": 31,
    "track": "production",
    "tier": "free",
    "title": {
      "hu": "Valós idejű események: LISTEN és NOTIFY",
      "en": "Real-Time Events with LISTEN & NOTIFY",
      "zh": "原生实时事件：LISTEN 与 NOTIFY"
    },
    "summary": {
      "hu": "Építs könnyűsúlyú pub/sub értesítéseket közvetlenül PostgreSQL tranzakciókhoz kötve.",
      "en": "Stream transactional pub/sub notifications straight from PostgreSQL without an extra broker.",
      "zh": "直接依托 PostgreSQL 事务发送轻量级实时发布/订阅事件。"
    },
    "agenticNote": {
      "hu": "A `NOTIFY` csak sikeres `COMMIT` után kézbesítődik — így a figyelő ágens sosem ébred fel visszagörgetett eseményre.",
      "en": "`NOTIFY` delivers strictly after `COMMIT`, ensuring reactive agents never wake on rolled-back writes.",
      "zh": "`NOTIFY` 仅在事务真正 `COMMIT` 后投递，响应式智能体绝不会因回滚而误触发。"
    },
    "code": "LISTEN weather_alerts;\n\n-- Inside alert producer transaction:\nSELECT pg_notify(\n  'weather_alerts',\n  json_build_object('station', 'Hill', 'temp_c', -18)::text\n);",
    "steps": [
      {
        "line": 0,
        "state": [
          {
            "k": "channel",
            "v": "weather_alerts"
          }
        ],
        "out": [],
        "explain": {
          "hu": "A kliens feliratkozik a `weather_alerts` csatornára aktív polling nélkül.",
          "en": "Workers subscribe to `weather_alerts` with zero busy-polling overhead.",
          "zh": "工作节点订阅 `weather_alerts` 频道，彻底告别轮询。"
        }
      },
      {
        "line": 3,
        "state": [
          {
            "k": "payload_limit",
            "v": "8000 bytes"
          }
        ],
        "out": [
          "Asynchronous notification \"weather_alerts\" with payload: {\"station\":\"Hill\",\"temp_c\":-18}"
        ],
        "explain": {
          "hu": "A `pg_notify` tranzakcionálisan elküldi a JSON eseményt (max 8000 bájt) minden feliratkozónak.",
          "en": "`pg_notify` dispatches the JSON event (up to 8000 bytes) transactionally to every listener.",
          "zh": "`pg_notify` 在事务提交时向全部订阅者推送 JSON 事件（上限 8000 字节）。"
        }
      }
    ],
    "quiz": {
      "q": {
        "hu": "Mikor kapják meg a feliratkozók a tranzakción belül hívott `pg_notify` üzenetet?",
        "en": "When do listeners receive a `pg_notify` issued inside a transaction?",
        "zh": "事务内调用的 `pg_notify` 何时送达订阅者？"
      },
      "opts": [
        {
          "hu": "Csak sikeres COMMIT után",
          "en": "Only after the transaction COMMITs",
          "zh": "仅在事务成功 COMMIT 之后"
        },
        {
          "hu": "Azonnal, még ROLLBACK előtt is",
          "en": "Immediately, even before ROLLBACK",
          "zh": "立即送达，哪怕之后回滚"
        },
        {
          "hu": "Csak szerver újraindításakor",
          "en": "On server restart",
          "zh": "重启时送达"
        }
      ],
      "ans": 0,
      "exp": {
        "hu": "A tranzakcionális kézbesítés garantálja a konzisztenciát az adatbázis állapota és az esemény között.",
        "en": "Transactional delivery guarantees listeners only see committed state.",
        "zh": "事务级投递确保订阅者只收到已提交状态对应的事件。"
      }
    }
  },
  {
    "id": "32-advisory-locks",
    "num": 32,
    "track": "production",
    "tier": "free",
    "title": {
      "hu": "Advisory Locks elosztott ágens-koordinációhoz",
      "en": "Advisory Locks for Distributed Agent Coordination",
      "zh": "咨询锁（Advisory Locks）实现分布式协同"
    },
    "summary": {
      "hu": "Koordinálj elosztott cron feladatokat és singleton ágenseket Redis nélkül, `pg_try_advisory_xact_lock`-kal.",
      "en": "Coordinate distributed cron jobs and leader election without Redis using `pg_try_advisory_xact_lock`.",
      "zh": "无需 Redis，用事务级 `pg_try_advisory_xact_lock` 完成分布式选主与防重入。"
    },
    "agenticNote": {
      "hu": "Ha 3 replika egyszerre futtatná a napi adatbázis-audit ágenst, a tranzakciós advisory lock garantálja, hogy pontosan 1 fusson.",
      "en": "When 3 replicas trigger a scheduled audit agent simultaneously, a transactional advisory lock guarantees exactly-once execution.",
      "zh": "多副本同时触发定时审计智能体时，事务咨询锁保证全局严格单次执行。"
    },
    "code": "BEGIN;\n  SELECT pg_try_advisory_xact_lock(hashtext('daily_weather_digest')) AS acquired;\n  -- Proceed only if acquired = true; lock auto-releases on COMMIT/ROLLBACK\nCOMMIT;",
    "steps": [
      {
        "line": 1,
        "state": [
          {
            "k": "lock_key",
            "v": "hashtext('daily_weather_digest')"
          },
          {
            "k": "acquired",
            "v": "true"
          }
        ],
        "out": [
          "acquired: t"
        ],
        "explain": {
          "hu": "A `pg_try_advisory_xact_lock` nem blokkol: azonnal `true`-t vagy `false`-t ad vissza.",
          "en": "`pg_try_advisory_xact_lock` is non-blocking, returning `true` to the winner and `false` to others.",
          "zh": "`pg_try_advisory_xact_lock` 非阻塞返回 `true` 或 `false`，避免线程挂起。"
        }
      },
      {
        "line": 3,
        "state": [
          {
            "k": "release",
            "v": "automatic at COMMIT"
          }
        ],
        "out": [
          "COMMIT"
        ],
        "explain": {
          "hu": "A `_xact_` változat tranzakció végén vagy kliens-szakadáskor automatikusan feloldódik — nincs beragadt zár.",
          "en": "The `_xact_` variant releases automatically on commit, rollback, or disconnect — zero stale locks.",
          "zh": "`_xact_` 变体在提交、回滚或断连时自动释放，绝无死锁残留。"
        }
      }
    ],
    "quiz": {
      "q": {
        "hu": "Mikor oldódik fel a `pg_try_advisory_xact_lock`?",
        "en": "When is a `pg_try_advisory_xact_lock` released?",
        "zh": "`pg_try_advisory_xact_lock` 何时自动释放？"
      },
      "opts": [
        {
          "hu": "A tranzakció végén (COMMIT vagy ROLLBACK)",
          "en": "Automatically at transaction end (COMMIT or ROLLBACK)",
          "zh": "事务结束（COMMIT 或 ROLLBACK）时自动释放"
        },
        {
          "hu": "Soha, manuálisan kell törölni",
          "en": "Never, must be manually deleted",
          "zh": "必须手动删除"
        },
        {
          "hu": "60 másodperc múlva",
          "en": "After 60 seconds",
          "zh": "60 秒后"
        }
      ],
      "ans": 0,
      "exp": {
        "hu": "A tranzakció-szintű advisory lock különösen biztonságos PgBouncer tranzakciós pooling mellett.",
        "en": "Transaction-scoped advisory locks work cleanly even with PgBouncer transaction pooling.",
        "zh": "事务级咨询锁在 PgBouncer 事务池模式下也完全安全。"
      }
    }
  },
  {
    "id": "33-safe-migrations",
    "num": 33,
    "track": "production",
    "tier": "free",
    "title": {
      "hu": "Zero-Downtime migrációk és lock_timeout",
      "en": "Zero-Downtime Schema Migrations & lock_timeout",
      "zh": "零停机表结构迁移与 lock_timeout"
    },
    "summary": {
      "hu": "Hajts végre sémaváltozásokat `lock_timeout` védelemmel és `NOT VALID` megszorítás-validálással.",
      "en": "Run online schema migrations using `lock_timeout`, `ADD CONSTRAINT ... NOT VALID`, and `VALIDATE CONSTRAINT`.",
      "zh": "通过 `lock_timeout` 与 `NOT VALID` + `VALIDATE` 实现在线零停机变更。"
    },
    "agenticNote": {
      "hu": "Egyetlen `ALTER TABLE` zár-sorbanállás megbéníthatja az egész termelési adatbázist; minden migrációs ágensnek kötelező `SET lock_timeout`!",
      "en": "A single queued `ALTER TABLE` lock can stall every production query; migration agents must always set `lock_timeout`.",
      "zh": "单条排队等待锁的 `ALTER TABLE` 即可阻塞全库查询；迁移智能体必须设置 `lock_timeout`。"
    },
    "code": "SET lock_timeout = '2s';\nALTER TABLE weather_readings\n  ADD CONSTRAINT chk_temp_bounds\n  CHECK (temp_c BETWEEN -90 AND 65) NOT VALID;\n\n-- Separate step without blocking reads/writes:\nALTER TABLE weather_readings\n  VALIDATE CONSTRAINT chk_temp_bounds;",
    "steps": [
      {
        "line": 0,
        "state": [
          {
            "k": "lock_timeout",
            "v": "2s fail-fast"
          }
        ],
        "out": [],
        "explain": {
          "hu": "Ha 2 másodpercen belül nem kap zárat, inkább gyorsan elbukik és újrapróbálja, minthogy feltartsa a forgalmat.",
          "en": "Fail fast in 2s instead of queuing behind a long query and blocking incoming traffic.",
          "zh": "2 秒拿不到锁立即失败重试，避免阻塞后续业务请求。"
        }
      },
      {
        "line": 3,
        "state": [
          {
            "k": "phase_1",
            "v": "NOT VALID (instant metadata lock)"
          }
        ],
        "out": [
          "ALTER TABLE"
        ],
        "explain": {
          "hu": "A `NOT VALID` azonnal érvényesül az új sorokra teljes táblaszkennelés nélkül.",
          "en": "`NOT VALID` takes a millisecond metadata lock and enforces the check on all new writes immediately.",
          "zh": "`NOT VALID` 仅需毫秒级元数据锁，立即约束新写入数据。"
        }
      },
      {
        "line": 7,
        "state": [
          {
            "k": "phase_2",
            "v": "VALIDATE (ShareUpdateExclusive)"
          }
        ],
        "out": [
          "ALTER TABLE"
        ],
        "explain": {
          "hu": "A `VALIDATE CONSTRAINT` gyengébb zárral ellenőrzi a régi sorokat, miközben az alkalmazás zavartalanul írhat.",
          "en": "`VALIDATE CONSTRAINT` scans existing rows under a weaker lock so live reads and writes continue.",
          "zh": "`VALIDATE CONSTRAINT` 使用低级别锁校验历史数据，不中断线上读写。"
        }
      }
    ],
    "quiz": {
      "q": {
        "hu": "Miért érdemes `CHECK (...) NOT VALID` + `VALIDATE CONSTRAINT` kétlépéses mintát használni?",
        "en": "Why split a new CHECK constraint into `NOT VALID` followed by `VALIDATE CONSTRAINT`?",
        "zh": "为什么新增 CHECK 约束要拆成 `NOT VALID` 和 `VALIDATE CONSTRAINT` 两步？"
      },
      "opts": [
        {
          "hu": "Elkerüli a hosszú exkluzív zárat nagy éles táblán",
          "en": "Avoids holding a long AccessExclusiveLock while scanning a huge live table",
          "zh": "避免在大表全表校验期间长期持有排他锁"
        },
        {
          "hu": "Kikapcsolja az ellenőrzést örökre",
          "en": "Disables validation forever",
          "zh": "永久禁用校验"
        },
        {
          "hu": "Csak PG 17-ben működik",
          "en": "Only works in PG 17",
          "zh": "仅 PG 17 支持"
        }
      ],
      "ans": 0,
      "exp": {
        "hu": "A kétlépéses minta ipari szabvány a zökkenőmentes, leállás nélküli PostgreSQL migrációkhoz.",
        "en": "The two-phase pattern is the gold standard for zero-downtime PostgreSQL migrations.",
        "zh": "两阶段验证是 PostgreSQL 零停机迁移的工业黄金标准。"
      }
    }
  },
  {
    "id": "34-pgtap-testing",
    "num": 34,
    "track": "production",
    "tier": "free",
    "title": {
      "hu": "Adatbázis unit tesztelés pgTAP és pg_prove segítségével",
      "en": "Database Unit Testing with pgTAP & pg_prove",
      "zh": "使用 pgTAP 与 pg_prove 编写数据库单元测试"
    },
    "summary": {
      "hu": "Teszteld SQL függvényeidet, triggereidet és RLS szabályaidat tranzakcióban visszagörgetett `pgTAP` állításokkal.",
      "en": "Test functions, triggers, and RLS policies with transactional `pgTAP` assertions and `pg_prove`.",
      "zh": "在自动回滚事务中用 `pgTAP` 断言测试函数、触发器与 RLS 策略。"
    },
    "agenticNote": {
      "hu": "A `pg_prove` tökéletes determinisztikus ellenőrző kapu (verifier) az önjavító SQL ágensek ciklusához.",
      "en": "`pg_prove` provides a crisp deterministic pass/fail verifier for self-healing SQL coding agents.",
      "zh": "`pg_prove` 为自修复 SQL 编码智能体提供确定性的自动化测试验证门禁。"
    },
    "code": "BEGIN;\nSELECT plan(2);\n\nSELECT has_index('public', 'weather_readings', 'idx_readings_active_station',\n  'Active station partial index exists');\nSELECT is(get_station_avg('HILL'), -7.0,\n  'HILL average excludes offline NULL readings');\n\nSELECT * FROM finish();\nROLLBACK;",
    "steps": [
      {
        "line": 0,
        "state": [
          {
            "k": "tx",
            "v": "BEGIN ... ROLLBACK"
          }
        ],
        "out": [],
        "explain": {
          "hu": "A teljes teszt egy `ROLLBACK`-kal záruló tranzakcióban fut — sosem hagy szemetet maga után.",
          "en": "Wrapping tests in `BEGIN ... ROLLBACK` guarantees a spotless database after every run.",
          "zh": "测试全程包裹在 `BEGIN ... ROLLBACK` 中，执行后零残留。"
        }
      },
      {
        "line": 5,
        "state": [
          {
            "k": "assertion",
            "v": "is(-7.0, -7.0)"
          }
        ],
        "out": [
          "ok 1 - Active station partial index exists",
          "ok 2 - HILL average excludes offline NULL readings",
          "All tests successful."
        ],
        "explain": {
          "hu": "A TAP kimenetet a `pg_prove` közvetlenül értelmezi CI/CD-ben és ágens-visszacsatolásban.",
          "en": "`pg_prove` parses standard TAP output for CI pipelines and agent self-healing loops.",
          "zh": "`pg_prove` 直接解析 TAP 输出，接入 CI 与智能体自修复循环。"
        }
      }
    ],
    "quiz": {
      "q": {
        "hu": "Miért zárul `ROLLBACK`-kal egy `pgTAP` tesztfájl?",
        "en": "Why does a `pgTAP` test file end with `ROLLBACK`?",
        "zh": "为什么 `pgTAP` 测试脚本通常以 `ROLLBACK` 结尾？"
      },
      "opts": [
        {
          "hu": "Visszaállítja az adatbázist tiszta állapotba tesztadatok nélkül",
          "en": "Reverts all test fixtures cleanly so tests stay isolated and repeatable",
          "zh": "自动撤销所有测试数据，确保测试隔离且可重复"
        },
        {
          "hu": "Mert a teszt elbukott",
          "en": "Because the test failed",
          "zh": "因为测试失败了"
        },
        {
          "hu": "Törli a sémát",
          "en": "Drops the schema",
          "zh": "删除整个模式"
        }
      ],
      "ans": 0,
      "exp": {
        "hu": "A tranzakcionális tesztelés másodpercenként százszor is megismételhető mellékhatások nélkül.",
        "en": "Transactional rollback keeps test suites lightning-fast and 100% side-effect free.",
        "zh": "事务回滚让测试套件极速且完全无副作用。"
      }
    }
  },
  {
    "id": "35-copy-bulk-io",
    "num": 35,
    "track": "production",
    "tier": "free",
    "title": {
      "hu": "COPY tömeges adatbetöltés és PgBouncer pooling",
      "en": "Bulk Ingestion with COPY & Connection Pooling",
      "zh": "COPY 高速批量导入与连接池调优"
    },
    "summary": {
      "hu": "Tölts be millió sorokat másodpercek alatt `COPY` segítségével az egyenkénti INSERT-ek helyett.",
      "en": "Ingest millions of rows in seconds with `COPY` instead of row-by-row INSERT loops.",
      "zh": "用流式 `COPY` 替代逐行 INSERT，数秒内灌入百万级数据。"
    },
    "agenticNote": {
      "hu": "ETL és embedding-feltöltő ágensek `COPY ... FROM STDIN` használatával 20–50x gyorsabbak, mint az ORM loopok.",
      "en": "ETL and vector-ingestion agents run 20–50x faster with `COPY ... FROM STDIN` than ORM insert loops.",
      "zh": "ETL 与向量入库智能体采用 `COPY ... FROM STDIN` 比 ORM 循环快 20–50 倍。"
    },
    "code": "CREATE TEMP TABLE staging_readings (LIKE weather_readings INCLUDING DEFAULTS);\nCOPY staging_readings (station_id, temp_c, recorded_at)\nFROM STDIN WITH (FORMAT csv, HEADER true, NULL 'OFFLINE');\n\nINSERT INTO weather_readings (station_id, temp_c, recorded_at)\nSELECT station_id, temp_c, recorded_at FROM staging_readings\nON CONFLICT DO NOTHING;",
    "steps": [
      {
        "line": 1,
        "state": [
          {
            "k": "null_marker",
            "v": "NULL 'OFFLINE'"
          }
        ],
        "out": [],
        "explain": {
          "hu": "A `NULL 'OFFLINE'` opció a CSV-ben lévő `'OFFLINE'` szöveget automatikusan valódi SQL `NULL`-lá konvertálja!",
          "en": "`NULL 'OFFLINE'` cleanly translates CSV `'OFFLINE'` tokens into genuine SQL `NULL` values.",
          "zh": "`NULL 'OFFLINE'` 在导入 CSV 时自动将离线标记转为真正的 SQL `NULL`。"
        }
      },
      {
        "line": 4,
        "state": [
          {
            "k": "pattern",
            "v": "Staging -> Idempotent Merge"
          }
        ],
        "out": [
          "COPY 100000",
          "INSERT 0 99842"
        ],
        "explain": {
          "hu": "A staging táblából végzett `ON CONFLICT DO NOTHING` duplikációmentessé teszi a tömeges betöltést.",
          "en": "Loading into a temp staging table then merging handles duplicates without aborting the batch.",
          "zh": "先入临时表再幂等合并，遇到重复行不会中断整批导入。"
        }
      }
    ],
    "quiz": {
      "q": {
        "hu": "Hogyan kezelheted CSV betöltéskor az `'OFFLINE'` szöveget valódi `NULL`-ként a `COPY` parancsban?",
        "en": "How do you map the CSV token `'OFFLINE'` to SQL `NULL` inside `COPY`?",
        "zh": "如何在 `COPY` 导入 CSV 时将 `'OFFLINE'` 映射为 SQL `NULL`？"
      },
      "opts": [
        {
          "hu": "WITH (FORMAT csv, NULL 'OFFLINE')",
          "en": "WITH (FORMAT csv, NULL 'OFFLINE')",
          "zh": "WITH (FORMAT csv, NULL 'OFFLINE')"
        },
        {
          "hu": "REPLACE 'OFFLINE' = 0",
          "en": "REPLACE 'OFFLINE' = 0",
          "zh": "REPLACE 'OFFLINE' = 0"
        },
        {
          "hu": "Nem lehetséges",
          "en": "Not possible",
          "zh": "无法实现"
        }
      ],
      "ans": 0,
      "exp": {
        "hu": "A `COPY` natív `NULL` opciója parszoláskor rögtön tiszta `NULL` értékeket állít elő.",
        "en": "`COPY`'s native `NULL` option parses sentinel strings straight into SQL `NULL`.",
        "zh": "`COPY` 原生 `NULL` 选项在流式解析时直接生成规范 `NULL`。"
      }
    }
  },
  {
    "id": "36-observability-pgstat",
    "num": 36,
    "track": "production",
    "tier": "free",
    "title": {
      "hu": "Teljesítményfigyelés: pg_stat_statements és pg_locks",
      "en": "Observability: pg_stat_statements & pg_locks",
      "zh": "可观测性：pg_stat_statements 与锁监控"
    },
    "summary": {
      "hu": "Találd meg a legdrágább lekérdezéseket a `pg_stat_statements` segítségével.",
      "en": "Pinpoint top CPU and I/O bottlenecks in production using `pg_stat_statements`.",
      "zh": "借助 `pg_stat_statements` 快速定位生产环境最耗资源的慢查询。"
    },
    "agenticNote": {
      "hu": "Egy SRE ágens óránként lekérdezi a Top 5 `total_exec_time` mintát és automatikus indexjavaslatot készít.",
      "en": "An SRE agent polls the top-5 `total_exec_time` digests hourly to propose targeted indexes.",
      "zh": "SRE 智能体每小时巡检耗时前五的 SQL 模板并自动生成索引优化建议。"
    },
    "code": "SELECT\n  LEFT(query, 70) AS digest,\n  calls,\n  ROUND(mean_exec_time::numeric, 2) AS avg_ms,\n  shared_blks_hit + shared_blks_read AS total_blks\nFROM pg_stat_statements\nORDER BY total_exec_time DESC\nLIMIT 5;",
    "steps": [
      {
        "line": 5,
        "state": [
          {
            "k": "extension",
            "v": "pg_stat_statements"
          }
        ],
        "out": [],
        "explain": {
          "hu": "A `pg_stat_statements` normalizálja a paramétereket (`$1`, `$2`), így azonos lekérdezés-mintákat összesít.",
          "en": "`pg_stat_statements` normalizes literals into `$1, $2` placeholders to aggregate query shapes.",
          "zh": "`pg_stat_statements` 自动归一化参数，按查询模板汇总统计。"
        }
      },
      {
        "line": 6,
        "state": [
          {
            "k": "sort",
            "v": "total_exec_time DESC"
          }
        ],
        "out": [
          "SELECT ... FROM weather_readings WHERE station_id = $1 | 48200 | 0.41 | 192800"
        ],
        "explain": {
          "hu": "Az összidő (`total_exec_time`) megmutatja a sokszor futó közepesen lassú lekérdezéseket is, nem csak az egyedi kiugrókat.",
          "en": "Sorting by `total_exec_time` catches high-frequency death-by-a-thousand-cuts queries.",
          "zh": "按总耗时排序不仅能抓大慢查询，也能揪出高频小慢查询。"
        }
      }
    ],
    "quiz": {
      "q": {
        "hu": "Miért érdemes gyakran `total_exec_time` szerint rendezni `max_exec_time` helyett?",
        "en": "Why sort `pg_stat_statements` by `total_exec_time` instead of only `max_exec_time`?",
        "zh": "为什么排查负载时常按 `total_exec_time` 排序而非仅看 `max_exec_time`？"
      },
      "opts": [
        {
          "hu": "Megmutatja, melyik lekérdezés emészti fel a legtöbb összes CPU/IO kapacitást",
          "en": "Reveals which query consumes the largest share of overall cluster load",
          "zh": "揭示消耗集群总负载占比最高的核心查询"
        },
        {
          "hu": "A max_exec_time mindig 0",
          "en": "max_exec_time is always 0",
          "zh": "max_exec_time 恒为 0"
        },
        {
          "hu": "Csak írásokat mér",
          "en": "Only measures writes",
          "zh": "仅统计写入"
        }
      ],
      "ans": 0,
      "exp": {
        "hu": "Egy 5 ms-os lekérdezés 100 000 hívással sokkal nagyobb terhelés, mint egyetlen 2 másodperces riport.",
        "en": "A 5 ms query called 100,000 times hurts capacity far more than a single 2 s report.",
        "zh": "执行 10 万次的 5ms 查询比单次 2 秒报表消耗大得多。"
      }
    }
  },
  {
    "id": "37-pgvector-embeddings",
    "num": 37,
    "track": "llm",
    "tier": "free",
    "title": {
      "hu": "pgvector: Embedding oszlopok és HNSW index",
      "en": "pgvector: Storing Embeddings & HNSW Indexing",
      "zh": "pgvector：向量列存储与 HNSW 索引"
    },
    "summary": {
      "hu": "Tárolj AI beágyazásokat közvetlenül PostgreSQL-ben és gyorsítsd meg a koszinusz-keresést HNSW-vel.",
      "en": "Store dense AI embeddings natively in PostgreSQL and accelerate cosine nearest-neighbor search with HNSW.",
      "zh": "在 PostgreSQL 原生存储向量嵌入，并用 HNSW 索引加速余弦近邻检索。"
    },
    "agenticNote": {
      "hu": "A pgvector egyesíti a relációs adatbázist és a vektoros memóriát: egyetlen ACID tranzakcióban frissül a szöveg, a jogosultság és a vektor!",
      "en": "pgvector unifies relational integrity and vector search — text, tenant RLS, and embeddings update in one ACID commit.",
      "zh": "pgvector 将关系完整性与向量检索合二为一，文本、租户权限与向量在同一 ACID 事务内同步更新。"
    },
    "code": "CREATE EXTENSION IF NOT EXISTS vector;\nCREATE TABLE knowledge_chunks (\n  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,\n  tenant_id UUID NOT NULL,\n  content TEXT NOT NULL,\n  embedding vector(1536) NOT NULL\n);\nCREATE INDEX idx_chunks_hnsw ON knowledge_chunks\n  USING hnsw (embedding vector_cosine_ops)\n  WITH (m = 16, ef_construction = 64);",
    "steps": [
      {
        "line": 5,
        "state": [
          {
            "k": "type",
            "v": "vector(1536)"
          }
        ],
        "out": [],
        "explain": {
          "hu": "A `vector(1536)` fix dimenziójú beágyazási típust definiál (pl. OpenAI/Gemini/BGE embeddingekhez).",
          "en": "`vector(1536)` stores fixed-dimension float32 embeddings directly alongside relational metadata.",
          "zh": "`vector(1536)` 直接与业务元数据同行存储固定维度嵌入向量。"
        }
      },
      {
        "line": 8,
        "state": [
          {
            "k": "index",
            "v": "HNSW (vector_cosine_ops)"
          }
        ],
        "out": [
          "CREATE EXTENSION",
          "CREATE TABLE",
          "CREATE INDEX"
        ],
        "explain": {
          "hu": "A HNSW gráf-index kiváló visszahívási arányt (recall) és alacsony késleltetést ad dinamikus beszúrásoknál is.",
          "en": "HNSW delivers high recall and low query latency even under continuous incremental inserts.",
          "zh": "HNSW 图索引在持续增量写入场景下依然保持高召回与低延迟。"
        }
      }
    ],
    "quiz": {
      "q": {
        "hu": "Melyik operátor számítja ki a koszinusz-távolságot pgvectorban?",
        "en": "Which operator computes cosine distance in pgvector?",
        "zh": "pgvector 中哪个运算符计算余弦距离？"
      },
      "opts": [
        {
          "hu": "<=>",
          "en": "<=>",
          "zh": "<=>"
        },
        {
          "hu": "@>",
          "en": "@>",
          "zh": "@>"
        },
        {
          "hu": "~*",
          "en": "~*",
          "zh": "~*"
        }
      ],
      "ans": 0,
      "exp": {
        "hu": "`<=>` = koszinusz-távolság, `<->` = L2 (euklideszi) távolság, `<#>` = negatív belső szorzat.",
        "en": "`<=>` is cosine distance, `<->` is L2 distance, and `<#>` is negative inner product.",
        "zh": "`<=>` 为余弦距离，`<->` 为欧氏 L2 距离，`<#>` 为负内积。"
      }
    }
  },
  {
    "id": "38-hybrid-rrf-search",
    "num": 38,
    "track": "llm",
    "tier": "free",
    "title": {
      "hu": "Hibrid keresés: RRF (Reciprocal Rank Fusion) SQL-ben",
      "en": "Hybrid Search: Reciprocal Rank Fusion (RRF) in SQL",
      "zh": "混合检索：纯 SQL 实现倒数排名融合（RRF）"
    },
    "summary": {
      "hu": "Kombináld a szemantikus `pgvector` és a kulcsszavas `tsvector` ranglistákat egyetlen CTE-ben.",
      "en": "Fuse semantic `pgvector` hits with exact lexical `tsvector` rankings using Reciprocal Rank Fusion.",
      "zh": "在单条 CTE 中通过 RRF 融合 `pgvector` 语义结果与 `tsvector` 词法排名。"
    },
    "agenticNote": {
      "hu": "A tiszta SQL RRF nulla külső infrastruktúrával hozza az ipari szintű hibrid RAG minőséget.",
      "en": "Pure-SQL RRF delivers production-grade hybrid RAG accuracy with zero external vector database.",
      "zh": "纯 SQL RRF 无需引入额外向量库即可实现工业级混合 RAG 检索精度。"
    },
    "code": "WITH sem AS (\n  SELECT id, ROW_NUMBER() OVER (ORDER BY embedding <=> $1) AS r\n  FROM knowledge_chunks ORDER BY embedding <=> $1 LIMIT 20\n), lex AS (\n  SELECT id, ROW_NUMBER() OVER (ORDER BY ts_rank(fts, websearch_to_tsquery($2)) DESC) AS r\n  FROM knowledge_chunks WHERE fts @@ websearch_to_tsquery($2) LIMIT 20\n)\nSELECT COALESCE(sem.id, lex.id) AS id,\n       COALESCE(1.0 / (60 + sem.r), 0) + COALESCE(1.0 / (60 + lex.r), 0) AS rrf_score\nFROM sem FULL OUTER JOIN lex ON sem.id = lex.id\nORDER BY rrf_score DESC LIMIT 5;",
    "steps": [
      {
        "line": 0,
        "state": [
          {
            "k": "sem_top",
            "v": "20 cosine neighbors"
          }
        ],
        "out": [],
        "explain": {
          "hu": "A `sem` CTE a legjobb 20 szemantikus találatot gyűjti össze koszinusz-távolsággal.",
          "en": "The `sem` CTE fetches the top-20 semantic neighbors by cosine distance.",
          "zh": "`sem` CTE 按余弦距离提取前 20 条语义相似片段。"
        }
      },
      {
        "line": 3,
        "state": [
          {
            "k": "lex_top",
            "v": "20 keyword hits"
          }
        ],
        "out": [],
        "explain": {
          "hu": "A `lex` CTE pontos szakkifejezésekre és hibakódokra rangsorol `ts_rank`-kel.",
          "en": "The `lex` CTE captures exact identifiers, error codes, and keywords via `ts_rank`.",
          "zh": "`lex` CTE 捕获精确标识符、错误码与关键词。"
        }
      },
      {
        "line": 8,
        "state": [
          {
            "k": "fusion",
            "v": "1/(60+r_sem) + 1/(60+r_lex)"
          }
        ],
        "out": [
          "id=42 | rrf_score=0.0325",
          "id=19 | rrf_score=0.0298"
        ],
        "explain": {
          "hu": "A `FULL OUTER JOIN` + `1/(60+r)` formula összefésüli mindkét világ legjobbjait normalizációs gond nélkül.",
          "en": "`FULL OUTER JOIN` plus `1/(60+r)` fuses both rankings cleanly without score-scale mismatch.",
          "zh": "`FULL OUTER JOIN` 搭配 `1/(60+r)` 消除量纲差异，稳健融合双路排名。"
        }
      }
    ],
    "quiz": {
      "q": {
        "hu": "Miért használ a hibrid RRF lekérdezés `FULL OUTER JOIN`-t az `INNER JOIN` helyett?",
        "en": "Why does hybrid RRF use `FULL OUTER JOIN` instead of `INNER JOIN`?",
        "zh": "为什么混合 RRF 使用 `FULL OUTER JOIN` 而不是 `INNER JOIN`？"
      },
      "opts": [
        {
          "hu": "Megtartja azokat a találatokat is, amelyek csak az egyik listában szerepelnek",
          "en": "Keeps relevant chunks that appeared in only semantic OR only lexical results",
          "zh": "保留仅命中语义或仅命中词法单路的相关片段"
        },
        {
          "hu": "Gyorsabb a JOIN",
          "en": "Faster join",
          "zh": "连接更快"
        },
        {
          "hu": "Kizárja a NULL értékeket",
          "en": "Excludes NULLs",
          "zh": "排除空值"
        }
      ],
      "ans": 0,
      "exp": {
        "hu": "A `FULL OUTER JOIN` egyesíti a két jelölthalmazt, míg a mindkettőben szereplő dokumentumok dupla RRF pontot kapnak.",
        "en": "`FULL OUTER JOIN` unions both candidate lists while boosting chunks confirmed by both signals.",
        "zh": "`FULL OUTER JOIN` 合并双路候选集，同时双路共现文档获得双倍加权。"
      }
    }
  },
  {
    "id": "39-structured-llm-catalog",
    "num": 39,
    "track": "llm",
    "tier": "free",
    "title": {
      "hu": "Sémakatalógus (information_schema) LLM Text-to-SQL kontextushoz",
      "en": "Schema Introspection for Accurate Text-to-SQL Prompts",
      "zh": "元数据自省：为 Text-to-SQL 生成精准模式上下文"
    },
    "summary": {
      "hu": "Állíts össze kompakt, géppel olvasható JSON sémaleírást a `pg_catalog`-ból LLM promptok számára.",
      "en": "Extract compact, exact JSON schema descriptions from `pg_catalog` to ground Text-to-SQL models.",
      "zh": "从 `pg_catalog` 提取紧凑精准的 JSON 表结构，消除 Text-to-SQL 幻觉。"
    },
    "agenticNote": {
      "hu": "Ha a prompt a valós `pg_catalog` oszlopneveit és `COMMENT ON` magyarázatait kapja, az LLM nem talál ki nem létező oszlopokat.",
      "en": "Grounding prompts with live `pg_catalog` columns and `COMMENT ON` descriptions cuts column hallucinations drastically.",
      "zh": "用实时 `pg_catalog` 列定义和表注释锚定提示词，大幅降低列名幻觉。"
    },
    "code": "SELECT\n  c.relname AS table_name,\n  jsonb_agg(\n    jsonb_build_object(\n      'col', a.attname,\n      'type', format_type(a.atttypid, a.atttypmod),\n      'nullable', NOT a.attnotnull\n    ) ORDER BY a.attnum\n  ) AS columns\nFROM pg_class c\nJOIN pg_attribute a ON a.attrelid = c.oid\nWHERE c.relnamespace = 'public'::regnamespace\n  AND c.relkind = 'r' AND a.attnum > 0 AND NOT a.attisdropped\nGROUP BY c.relname;",
    "steps": [
      {
        "line": 9,
        "state": [
          {
            "k": "catalog",
            "v": "pg_class + pg_attribute"
          }
        ],
        "out": [],
        "explain": {
          "hu": "A `pg_class` és `pg_attribute` közvetlen hozzáférést ad minden táblához, típushoz és `NOT NULL` jelzőhöz.",
          "en": "`pg_class` and `pg_attribute` expose exact table metadata including nullability.",
          "zh": "`pg_class` 与 `pg_attribute` 提供精确的表、列类型及可空性元数据。"
        }
      },
      {
        "line": 2,
        "state": [
          {
            "k": "output",
            "v": "JSONB schema manifest"
          }
        ],
        "out": [
          "weather_readings | [{\"col\":\"temp_c\",\"type\":\"integer\",\"nullable\":true}]"
        ],
        "explain": {
          "hu": "A `nullable: true` információ rögtön figyelmezteti a Text-to-SQL ágenst a `NULL` kezelésre!",
          "en": "Exposing `nullable: true` immediately alerts Text-to-SQL agents to add `IS NOT NULL` and `NULLS LAST`!",
          "zh": "显式提供 `nullable: true` 可立刻提醒 Text-to-SQL 智能体加上 `IS NOT NULL` 与 `NULLS LAST`！"
        }
      }
    ],
    "quiz": {
      "q": {
        "hu": "Mit jelent a `NOT a.attnotnull` mező a `pg_attribute` táblában?",
        "en": "What does `NOT a.attnotnull` indicate in `pg_attribute`?",
        "zh": "`pg_attribute` 中的 `NOT a.attnotnull` 表示什么？"
      },
      "opts": [
        {
          "hu": "Az oszlop engedélyezi a NULL értéket",
          "en": "The column allows NULL values",
          "zh": "该列允许存放 NULL 值"
        },
        {
          "hu": "Az oszlop elsődleges kulcs",
          "en": "The column is a primary key",
          "zh": "该列为主键"
        },
        {
          "hu": "Az oszlop törölve van",
          "en": "The column is dropped",
          "zh": "该列已删除"
        }
      ],
      "ans": 0,
      "exp": {
        "hu": "Ha `attnotnull` hamis, az oszlop tartalmazhat `NULL`-t — kritikus adat a megbízható SQL generáláshoz.",
        "en": "When `attnotnull` is false, queries must handle `NULL` explicitly.",
        "zh": "当 `attnotnull` 为假时，查询必须显式处理 `NULL`。"
      }
    }
  },
  {
    "id": "40-backup-pitr",
    "num": 40,
    "track": "production",
    "tier": "free",
    "title": {
      "hu": "Mentések, WAL archiválás és Point-in-Time Recovery",
      "en": "Backups, WAL Archiving & Point-in-Time Recovery (PITR)",
      "zh": "备份、WAL 归档与任意时间点恢复（PITR）"
    },
    "summary": {
      "hu": "Különböztesd meg a logikai `pg_dump` és a fizikai `pg_basebackup` + WAL alapú PITR helyreállítást.",
      "en": "Master logical `pg_dump` vs physical `pg_basebackup` + WAL archiving for second-accurate PITR.",
      "zh": "掌握逻辑 `pg_dump` 与物理 `pg_basebackup` + WAL 归档，实现秒级时间点恢复。"
    },
    "agenticNote": {
      "hu": "Autonóm migrációs pipeline előtt mindig ellenőrizd, hogy él a WAL-archiválás és megvan a friss visszaállítási pont!",
      "en": "Before any autonomous schema agent runs, verify WAL archiving and a fresh restore point exist.",
      "zh": "任何自主迁移智能体执行前，务必确认 WAL 归档正常且已创建还原点。"
    },
    "code": "-- Create a named recovery barrier before risky batch/agent runs:\nSELECT pg_create_restore_point('pre_agent_migration_2026_01');\n\n-- Inspect live WAL archiving health:\nSELECT archived_count, failed_count, last_archived_time\nFROM pg_stat_archiver;",
    "steps": [
      {
        "line": 1,
        "state": [
          {
            "k": "restore_point",
            "v": "pre_agent_migration_2026_01"
          }
        ],
        "out": [
          "0/1A0024B8"
        ],
        "explain": {
          "hu": "A `pg_create_restore_point` nevesített WAL LSN pozíciót rögzít, amelyre hajszálpontosan vissza lehet állni.",
          "en": "`pg_create_restore_point` records a named WAL LSN target for exact PITR rollback.",
          "zh": "`pg_create_restore_point` 在 WAL 中写入命名还原点，便于精确回档。"
        }
      },
      {
        "line": 4,
        "state": [
          {
            "k": "archiver",
            "v": "failed_count = 0"
          }
        ],
        "out": [
          "4120 | 0 | 2026-01-15 08:01Z"
        ],
        "explain": {
          "hu": "A `pg_stat_archiver` azonnali riasztást ad, ha bármelyik WAL szegmens mentése sikertelen.",
          "en": "`pg_stat_archiver` alerts immediately if any WAL segment fails to archive.",
          "zh": "`pg_stat_archiver` 实时监控 WAL 归档健康度，零容忍失败。"
        }
      }
    ],
    "quiz": {
      "q": {
        "hu": "Melyik függvény rögzít nevesített visszaállítási pontot a WAL naplóban?",
        "en": "Which PostgreSQL function writes a named recovery target into the WAL stream?",
        "zh": "哪个函数可在 WAL 日志流中记录命名还原点？"
      },
      "opts": [
        {
          "hu": "pg_create_restore_point()",
          "en": "pg_create_restore_point()",
          "zh": "pg_create_restore_point()"
        },
        {
          "hu": "pg_save_snapshot()",
          "en": "pg_save_snapshot()",
          "zh": "pg_save_snapshot()"
        },
        {
          "hu": "pg_checkpoint_tag()",
          "en": "pg_checkpoint_tag()",
          "zh": "pg_checkpoint_tag()"
        }
      ],
      "ans": 0,
      "exp": {
        "hu": "A `pg_create_restore_point('name')` lehetővé teszi a `recovery_target_name` alapú pontos PITR helyreállítást.",
        "en": "`pg_create_restore_point('name')` pairs with `recovery_target_name` for exact PITR.",
        "zh": "`pg_create_restore_point` 配合 `recovery_target_name` 实现精准 PITR 恢复。"
      }
    }
  },
  {
    "id": "41-logical-replication",
    "num": 41,
    "track": "production",
    "tier": "free",
    "title": {
      "hu": "Logikai replikáció és Change Data Capture (CDC)",
      "en": "Logical Replication & Change Data Capture (CDC)",
      "zh": "逻辑复制与变更数据捕获（CDC）"
    },
    "summary": {
      "hu": "Publikálj táblaváltozásokat valós időben analitikai rendszerek és AI indexelők felé.",
      "en": "Stream row-level table changes in real time to analytics warehouses and AI embedding indexers.",
      "zh": "将行级数据变更实时流式推送到分析数仓与 AI 向量索引服务。"
    },
    "agenticNote": {
      "hu": "CDC publikációval a `pgvector` embedding-frissítő ágens csak a ténylegesen megváltozott dokumentumokat vektorizálja újra!",
      "en": "Using logical replication CDC, your embedding agent re-indexes only rows that actually changed.",
      "zh": "借助逻辑复制 CDC，嵌入更新智能体只重算真正发生变化的文档向量。"
    },
    "code": "CREATE PUBLICATION rag_docs_pub\n  FOR TABLE knowledge_chunks (id, tenant_id, content)\n  WITH (publish = 'insert, update, delete');\n\nSELECT pubname, pubinsert, pubupdate, pubdelete\nFROM pg_publication\nWHERE pubname = 'rag_docs_pub';",
    "steps": [
      {
        "line": 1,
        "state": [
          {
            "k": "column_list",
            "v": "(id, tenant_id, content)"
          }
        ],
        "out": [],
        "explain": {
          "hu": "PostgreSQL 15+ oszloplistás publikációval csak a szükséges mezők utaznak a hálózaton.",
          "en": "Column lists in PostgreSQL 15+ publish only the needed columns over the wire.",
          "zh": "PostgreSQL 15+ 支持列过滤发布，仅同步必要字段。"
        }
      },
      {
        "line": 4,
        "state": [
          {
            "k": "pub",
            "v": "rag_docs_pub active"
          }
        ],
        "out": [
          "rag_docs_pub | t | t | t"
        ],
        "explain": {
          "hu": "Bármely feliratkozó (másik Postgres vagy Debezium/CDC fogyasztó) megkapja a sor-szintű változásokat.",
          "en": "Subscribers or CDC consumers receive ordered row-level mutations straight from the WAL.",
          "zh": "下游订阅端或 CDC 消费者直接从 WAL 获取有序行级变更。"
        }
      }
    ],
    "quiz": {
      "q": {
        "hu": "Milyen előnye van a logikai replikációnak a fizikai replikációval szemben?",
        "en": "What advantage does logical replication have over physical streaming replication?",
        "zh": "逻辑复制相比物理流复制有什么独特优势？"
      },
      "opts": [
        {
          "hu": "Tábla- és oszlopszinten szűrhető, és különböző főverziók között is működik",
          "en": "Supports table/column filtering and works across major PostgreSQL versions",
          "zh": "支持按表/列过滤，并可跨 PostgreSQL 大版本升级"
        },
        {
          "hu": "Nem igényel WAL-t",
          "en": "Needs no WAL",
          "zh": "不需要 WAL"
        },
        {
          "hu": "Csak DELETE-et másol",
          "en": "Only replicates DELETEs",
          "zh": "仅复制删除操作"
        }
      ],
      "ans": 0,
      "exp": {
        "hu": "A logikai replikáció ideális CDC-hez, részleges szinkronhoz és zero-downtime főverzió-frissítéshez.",
        "en": "Logical replication powers CDC pipelines, selective sync, and zero-downtime major upgrades.",
        "zh": "逻辑复制广泛用于 CDC、选择性同步及零停机大版本升级。"
      }
    }
  },
  {
    "id": "42-query-anti-patterns",
    "num": 42,
    "track": "production",
    "tier": "free",
    "title": {
      "hu": "SQL anti-minták: N+1, implicit cast és SELECT *",
      "en": "SQL Anti-Patterns: N+1, Implicit Casts & SELECT *",
      "zh": "SQL 反模式：N+1 查询、隐式类型转换与 SELECT *"
    },
    "summary": {
      "hu": "Szűrd ki a 3 leggyakoribb éles teljesítménygyilkost egyetlen `UNNEST` vagy `ANY($1)` kötegelt lekérdezéssel.",
      "en": "Eliminate N+1 loops and implicit type-cast index misses using batched `= ANY($1)` queries.",
      "zh": "用 `= ANY($1)` 批量查询消除 N+1 循环与隐式类型转换导致的索引失效。"
    },
    "agenticNote": {
      "hu": "Ha egy kódoló ágens ciklusban hív adatbázist, a kódreview szabályodnak azonnal `= ANY($1::text[])` kötegelést kell kérnie!",
      "en": "When a coding agent queries inside a loop, your review guardrail should require `= ANY($1::text[])` batching.",
      "zh": "若编码智能体在循环内查库，评审规则应立刻要求改写为 `= ANY($1::text[])` 批量查询。"
    },
    "code": "-- Batched lookup replaces N+1 round-trips:\nSELECT s.code, r.temp_c\nFROM stations s\nLEFT JOIN LATERAL (\n  SELECT temp_c FROM weather_readings\n  WHERE station_id = s.id AND temp_c IS NOT NULL\n  ORDER BY recorded_at DESC LIMIT 1\n) r ON TRUE\nWHERE s.code = ANY(ARRAY['HILL', 'PARK', 'LAKE']);",
    "steps": [
      {
        "line": 8,
        "state": [
          {
            "k": "batch_op",
            "v": "= ANY(ARRAY[...])"
          }
        ],
        "out": [],
        "explain": {
          "hu": "A `= ANY($1)` egyetlen hálózati körben, típusbiztos tömbparaméterrel kérdez le száz állomást.",
          "en": "`= ANY($1)` fetches hundreds of stations in one round-trip using a single typed array parameter.",
          "zh": "`= ANY($1)` 用单一强类型数组参数在一次往返中查完数百站点。"
        }
      },
      {
        "line": 3,
        "state": [
          {
            "k": "round_trips",
            "v": "1 (was 101)"
          }
        ],
        "out": [
          "HILL | -7",
          "PARK | -2",
          "LAKE | NULL"
        ],
        "explain": {
          "hu": "Az N+1 hálózati késleltetés eltűnik, miközben a `LAKE` továbbra is őszintén `NULL`-t ad vissza.",
          "en": "N+1 network latency disappears while offline `LAKE` stays truthfully `NULL`.",
          "zh": "彻底消除 N+1 网络往返延迟，同时离线 `LAKE` 如实返回 `NULL`。"
        }
      }
    ],
    "quiz": {
      "q": {
        "hu": "Melyik PostgreSQL operátor ideális paraméterezett lista-kereséshez dinamikus `IN (?,?,?)` generálás helyett?",
        "en": "Which PostgreSQL operator replaces dynamic `IN (?,?,?)` placeholders with a single array parameter?",
        "zh": "PostgreSQL 中哪个运算符可用单个数组参数取代动态拼接的 `IN (?,?,?)`？"
      },
      "opts": [
        {
          "hu": "= ANY($1)",
          "en": "= ANY($1)",
          "zh": "= ANY($1)"
        },
        {
          "hu": "MATCHES($1)",
          "en": "MATCHES($1)",
          "zh": "MATCHES($1)"
        },
        {
          "hu": "CONTAINS($1)",
          "en": "CONTAINS($1)",
          "zh": "CONTAINS($1)"
        }
      ],
      "ans": 0,
      "exp": {
        "hu": "A `= ANY($1)` fix lekérdezés-tervet tart fenn a `pg_stat_statements`-ben és kiküszöböli a SQL összefűzést.",
        "en": "`= ANY($1)` keeps one stable query digest and avoids dynamic placeholder concatenation.",
        "zh": "`= ANY($1)` 保持查询模板稳定，无需动态拼接占位符。"
      }
    }
  },
  {
    "id": "43-temporal-history",
    "num": 43,
    "track": "production",
    "tier": "free",
    "title": {
      "hu": "Idősoros verziózás és bitemporális történeti táblák",
      "en": "Temporal History & Effective-Dated Tables",
      "zh": "时态历史表与生效期追踪"
    },
    "summary": {
      "hu": "Kérdezz vissza tetszőleges múltbeli pillanatot `TSTZRANGE` érvényességi intervallummal.",
      "en": "Query exact historical state at any point in time using `TSTZRANGE` validity windows.",
      "zh": "借助 `TSTZRANGE` 生效区间，随时回溯任意历史时刻的精确状态。"
    },
    "agenticNote": {
      "hu": "Pénzügyi és szabályozási ágensek pontosan meg tudják mondani: „mi volt a díjszabás 2026. január 10-én 12:00-kor?”",
      "en": "Compliance and billing agents can prove the exact tariff active at any historical timestamp.",
      "zh": "合规与计费智能体可精准证明任意历史时刻生效的费率版本。"
    },
    "code": "SELECT plan_code, price_cents\nFROM pricing_history\nWHERE plan_code = 'PRO'\n  AND valid_during @> TIMESTAMPTZ '2026-01-10 12:00+00';",
    "steps": [
      {
        "line": 1,
        "state": [
          {
            "k": "table",
            "v": "pricing_history (bitemporal)"
          }
        ],
        "out": [],
        "explain": {
          "hu": "A történeti tábla minden díjváltozást új sorban rögzít felülírás helyett.",
          "en": "The history table appends each tariff revision as a new row rather than overwriting.",
          "zh": "历史表将每次费率调整追加为新行，而非原地覆盖。"
        }
      },
      {
        "line": 3,
        "state": [
          {
            "k": "operator",
            "v": "@> (range contains instant)"
          }
        ],
        "out": [
          "PRO | 1900"
        ],
        "explain": {
          "hu": "A `@>` operátor GiST indexszel pillanatok alatt megtalálja a megadott időpontot tartalmazó tartományt.",
          "en": "The `@>` contains-element operator uses a GiST index to locate the active version instantly.",
          "zh": "`@>` 包含运算符借助 GiST 索引瞬间定位包含目标时刻的版本。"
        }
      }
    ],
    "quiz": {
      "q": {
        "hu": "Mit vizsgál a `valid_during @> now()` kifejezés egy `TSTZRANGE` oszlopon?",
        "en": "What does `valid_during @> now()` test on a `TSTZRANGE` column?",
        "zh": "`TSTZRANGE` 列上的 `valid_during @> now()` 判断什么？"
      },
      "opts": [
        {
          "hu": "Hogy az aktuális időpont beleesik-e az érvényességi tartományba",
          "en": "Whether the current timestamp falls inside the validity range",
          "zh": "当前时刻是否落在该生效区间内"
        },
        {
          "hu": "Hogy nagyobb-e a sor",
          "en": "Whether the row is larger",
          "zh": "行是否更大"
        },
        {
          "hu": "Hogy üres-e a tartomány",
          "en": "Whether the range is empty",
          "zh": "区间是否为空"
        }
      ],
      "ans": 0,
      "exp": {
        "hu": "A `@>` tartomány-tartalmazás tiszta, indexelhető időpont-ellenőrzést ad.",
        "en": "`@>` checks range membership cleanly and uses GiST indexes.",
        "zh": "`@>` 简洁执行区间包含检查并支持 GiST 索引。"
      }
    }
  },
  {
    "id": "44-security-definer-views",
    "num": 44,
    "track": "production",
    "tier": "free",
    "title": {
      "hu": "SECURITY INVOKER nézetek és PostgreSQL 17 biztonság",
      "en": "SECURITY INVOKER Views & Safe Privilege Boundaries",
      "zh": "SECURITY INVOKER 视图与安全权限边界"
    },
    "summary": {
      "hu": "Használd a `WITH (security_invoker = true)` opciót, hogy a nézet tiszteletben tartsa a hívó RLS szabályait!",
      "en": "Always add `WITH (security_invoker = true)` so views enforce the caller's Row-Level Security policies.",
      "zh": "务必加上 `WITH (security_invoker = true)`，确保视图严格执行调用者的 RLS 策略。"
    },
    "agenticNote": {
      "hu": "Alapértelmezés szerint a PostgreSQL nézetek a létrehozó jogával futnak, ami megkerülheti az RLS-t — a `security_invoker = true` zárja be ezt a rést!",
      "en": "Default PostgreSQL views run as the view owner and can bypass RLS — `security_invoker = true` closes that hole.",
      "zh": "默认视图以创建者权限运行可能绕过 RLS，设置 `security_invoker = true` 彻底封堵漏洞。"
    },
    "code": "CREATE VIEW v_tenant_weather\nWITH (security_invoker = true) AS\nSELECT station_code, temp_c, recorded_at\nFROM weather_readings\nWHERE temp_c IS NOT NULL;",
    "steps": [
      {
        "line": 1,
        "state": [
          {
            "k": "mode",
            "v": "security_invoker = true"
          }
        ],
        "out": [],
        "explain": {
          "hu": "A `security_invoker = true` (PostgreSQL 15+) garantálja, hogy a hívó felhasználó (pl. `agent_reader`) RLS szabályai érvényesüljenek.",
          "en": "`security_invoker = true` ensures the underlying table checks the caller's permissions and RLS policies.",
          "zh": "`security_invoker = true` 确保底层表按调用者权限与 RLS 策略过滤。"
        }
      },
      {
        "line": 4,
        "state": [
          {
            "k": "safety",
            "v": "RLS + non-NULL enforced"
          }
        ],
        "out": [
          "CREATE VIEW"
        ],
        "explain": {
          "hu": "Tökéletes, biztonságos adat-szerződés többbérlős alkalmazások és MCP szerverek számára.",
          "en": "A rock-solid data contract for multi-tenant apps and MCP servers.",
          "zh": "为多租户应用和 MCP 服务器提供坚固的数据安全契约。"
        }
      }
    ],
    "quiz": {
      "q": {
        "hu": "Miért fontos a `WITH (security_invoker = true)` egy RLS-védett táblára épülő VIEW-nál?",
        "en": "Why is `WITH (security_invoker = true)` critical on a VIEW over an RLS-protected table?",
        "zh": "为什么在启用 RLS 的表上建视图必须使用 `WITH (security_invoker = true)`？"
      },
      "opts": [
        {
          "hu": "Hogy a hívó felhasználó jogosultságai és RLS szabályai érvényesüljenek",
          "en": "So the caller's permissions and RLS policies are enforced instead of the view owner's",
          "zh": "确保执行调用者的权限和 RLS 策略，而非视图所有者权限"
        },
        {
          "hu": "Hogy titkosítsa a nézetet",
          "en": "To encrypt the view",
          "zh": "用于加密视图"
        },
        {
          "hu": "Hogy gyorsítsa a JOIN-t",
          "en": "To speed up joins",
          "zh": "用于加速连接"
        }
      ],
      "ans": 0,
      "exp": {
        "hu": "Enélkül egy superuser által létrehozott nézet megkerülheti a bérlői RLS elszigetelést.",
        "en": "Without it, a view owned by a privileged role can bypass tenant RLS policies.",
        "zh": "若不开启，由高权限角色创建的视图可能绕过租户 RLS 隔离。"
      }
    }
  },
  {
    "id": "45-weather-capstone",
    "num": 45,
    "track": "production",
    "tier": "free",
    "title": {
      "hu": "Weather Report Capstone: NULL vs 0°C PostgreSQL 17-ben",
      "en": "Weather Report Capstone: NULL vs 0°C in PostgreSQL 17",
      "zh": "气象站综合实战：PostgreSQL 17 精准区分 NULL 与 0°C"
    },
    "summary": {
      "hu": "Állítsd össze a hibabiztos időjárás-jelentést: valódi 0°C megőrzése, offline NULL kizárása, holtverseny-kezelés és teljes áramszünet jelentése.",
      "en": "Build the bulletproof Weather Report query: preserve real 0°C readings, exclude offline NULLs, keep ties, and report total outages cleanly.",
      "zh": "构建防缺陷气象站报表查询：保留真实 0°C、排除离线 NULL、完整呈现并列冠军并正确报告全站离线。"
    },
    "agenticNote": {
      "hu": "Ez a lekérdezés az MCP `get_warmest_station` eszköz szíve: egyetlen determinisztikus CTE, amely fagyban, 0°C-on, döntetlennél és teljes kimaradásnál is helyes!",
      "en": "This exact CTE powers the MCP `get_warmest_station` tool — deterministic across cold snaps, 0°C, ties, and total outages.",
      "zh": "该 CTE 直接驱动 MCP `get_warmest_station` 工具——在寒潮、0°C、并列及全站断网下均百分百准确！"
    },
    "code": "WITH sensors(station, temp_c) AS (\n  VALUES ('Hill', -7), ('Park', -2), ('Lake', NULL::int)\n),\nranked AS (\n  SELECT station, temp_c,\n         DENSE_RANK() OVER (ORDER BY temp_c DESC NULLS LAST) AS rnk\n  FROM sensors\n  WHERE temp_c IS NOT NULL\n)\nSELECT\n  COALESCE(string_agg(station || ' (' || temp_c || '°C)', ', '), 'NO_ACTIVE_SENSORS') AS warmest_report,\n  COUNT(*) AS winner_count\nFROM ranked\nWHERE rnk = 1;",
    "steps": [
      {
        "line": 1,
        "state": [
          {
            "k": "Hill",
            "v": "-7°C"
          },
          {
            "k": "Park",
            "v": "-2°C"
          },
          {
            "k": "Lake",
            "v": "NULL (offline)"
          }
        ],
        "out": [],
        "explain": {
          "hu": "A `Lake` szenzor offline (`NULL::int`), míg a `Hill` (−7) és `Park` (−2) aktív. Ha a NULL-t 0-ra cserélnénk, Lake hamisan nyerne!",
          "en": "`Lake` is offline (`NULL::int`), while `Hill` (−7) and `Park` (−2) are active. Coercing NULL to 0 would falsely crown Lake!",
          "zh": "`Lake` 离线（`NULL::int`），`Hill`（−7）和 `Park`（−2）在线。若误将 NULL 替换为 0，Lake 会错误夺冠！"
        }
      },
      {
        "line": 7,
        "state": [
          {
            "k": "filtered",
            "v": "WHERE temp_c IS NOT NULL"
          },
          {
            "k": "kept",
            "v": "Hill (-7), Park (-2)"
          }
        ],
        "out": [],
        "explain": {
          "hu": "A `WHERE temp_c IS NOT NULL` pontosan csak az offline szenzorokat szűri ki — a `0°C` tökéletesen megmarad!",
          "en": "`WHERE temp_c IS NOT NULL` drops only offline sensors — a genuine `0°C` reading passes right through!",
          "zh": "`WHERE temp_c IS NOT NULL` 仅过滤离线传感器，真实的 `0°C` 读数完整保留！"
        }
      },
      {
        "line": 5,
        "state": [
          {
            "k": "DENSE_RANK",
            "v": "Park=1, Hill=2"
          }
        ],
        "out": [],
        "explain": {
          "hu": "A `DENSE_RANK() OVER (ORDER BY temp_c DESC NULLS LAST)` minden holtversenyes győztest 1. helyen tart.",
          "en": "`DENSE_RANK()` keeps every tied warmest station at rank 1 without arbitrarily dropping ties.",
          "zh": "`DENSE_RANK()` 将所有并列最高温站点同时记为第 1 名，不遗漏平局。"
        }
      },
      {
        "line": 10,
        "state": [
          {
            "k": "winner_count",
            "v": "1"
          },
          {
            "k": "outage_safe",
            "v": "NO_ACTIVE_SENSORS"
          }
        ],
        "out": [
          "Park (-2°C) | 1"
        ],
        "explain": {
          "hu": "Ha minden szenzor offline, a `ranked` üres, a `string_agg` NULL, és a `COALESCE` csak a végső szöveges jelentésnél ad `'NO_ACTIVE_SENSORS'` üzenetet!",
          "en": "If every sensor is offline, `string_agg` returns NULL and `COALESCE` cleanly reports `'NO_ACTIVE_SENSORS'` with `winner_count = 0`!",
          "zh": "若全部离线，`string_agg` 为 NULL，仅在最终文本报告处用 `COALESCE` 返回 `'NO_ACTIVE_SENSORS'` 且 `winner_count = 0`！"
        }
      }
    ],
    "quiz": {
      "q": {
        "hu": "Ha Hill = 0°C, Park = −4°C, Lake = NULL, mit ad vissza a Weather Report Capstone lekérdezés?",
        "en": "If Hill = 0°C, Park = −4°C, Lake = NULL, what does the Weather Report Capstone return?",
        "zh": "若 Hill = 0°C、Park = −4°C、Lake = NULL，气象站实战查询返回什么？"
      },
      "opts": [
        {
          "hu": "Hill (0°C) | winner_count = 1",
          "en": "Hill (0°C) | winner_count = 1",
          "zh": "Hill (0°C) | winner_count = 1"
        },
        {
          "hu": "Lake (0°C) | winner_count = 1",
          "en": "Lake (0°C) | winner_count = 1",
          "zh": "Lake (0°C) | winner_count = 1"
        },
        {
          "hu": "NO_ACTIVE_SENSORS | 0",
          "en": "NO_ACTIVE_SENSORS | 0",
          "zh": "NO_ACTIVE_SENSORS | 0"
        }
      ],
      "ans": 0,
      "exp": {
        "hu": "A 0°C nem NULL, ezért `Hill` jogosan nyer; az offline `Lake` (`NULL`) kiszűrődik.",
        "en": "0°C is a real non-NULL reading so `Hill` wins legitimately while offline `Lake` is excluded.",
        "zh": "0°C 是真实的非空读数，Hill 正确胜出，离线 Lake 被安全排除。"
      }
    }
  },
  {
    "id": "46-react-sql-loop",
    "num": 46,
    "track": "agentic",
    "tier": "free",
    "title": {
      "hu": "ReAct SQL Ágens ciklus: Állapot és eszköznapló",
      "en": "ReAct SQL Agent Loop: State & Tool Trace Ledger",
      "zh": "ReAct SQL 智能体闭环：状态表与工具轨迹账本"
    },
    "summary": {
      "hu": "Tervezz perzisztens PostgreSQL állapotgépet a Thought → Action → Observation ReAct ágens-ciklus számára.",
      "en": "Design a durable PostgreSQL state ledger for Thought → Action → Observation ReAct agent turns.",
      "zh": "用 PostgreSQL 设计持久化的 ReAct（思考 → 行动 → 观察）智能体状态账本。"
    },
    "agenticNote": {
      "hu": "Memóriában tartott ágens-ciklus összeomláskor elveszik; PostgreSQL-ben tárolt ReAct napló bármikor folytatható és auditálható.",
      "en": "In-memory ReAct loops vanish on crash; persisting each step in PostgreSQL makes runs resumable and auditable.",
      "zh": "内存中的 ReAct 循环宕机即丢；持久化到 PostgreSQL 后支持断点续跑与完整审计。"
    },
    "code": "CREATE TABLE react_steps (\n  run_id UUID NOT NULL,\n  step_no INT NOT NULL,\n  phase TEXT NOT NULL CHECK (phase IN ('thought','action','observation','final')),\n  tool_name TEXT,\n  payload JSONB NOT NULL,\n  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),\n  PRIMARY KEY (run_id, step_no)\n);\nINSERT INTO react_steps (run_id, step_no, phase, tool_name, payload)\nVALUES ('0194a100-0000-7000-8000-000000000001', 1, 'action', 'run_readonly_sql',\n        '{\"sql\":\"SELECT code, temp_c FROM v_tenant_weather LIMIT 5\"}');",
    "steps": [
      {
        "line": 3,
        "state": [
          {
            "k": "phase_guard",
            "v": "thought|action|observation|final"
          }
        ],
        "out": [],
        "explain": {
          "hu": "A `CHECK` megszorítás csak érvényes ReAct fázisokat enged rögzíteni.",
          "en": "The `CHECK` constraint guarantees only valid ReAct phases enter the ledger.",
          "zh": "`CHECK` 约束确保账本只记录合法的 ReAct 阶段。"
        }
      },
      {
        "line": 7,
        "state": [
          {
            "k": "pk",
            "v": "(run_id, step_no)"
          }
        ],
        "out": [
          "CREATE TABLE",
          "INSERT 0 1"
        ],
        "explain": {
          "hu": "Az összetett kulcs `(run_id, step_no)` idempotenssé teszi az újrapróbált lépéseket.",
          "en": "The composite primary key `(run_id, step_no)` prevents duplicate step replays on retry.",
          "zh": "复合主键 `(run_id, step_no)` 防止重试时写入重复步骤。"
        }
      }
    ],
    "quiz": {
      "q": {
        "hu": "Miért érdemes `(run_id, step_no)` összetett elsődleges kulcsot használni a ReAct naplóban?",
        "en": "Why use a composite primary key `(run_id, step_no)` for a ReAct trace table?",
        "zh": "为什么 ReAct 轨迹表应使用 `(run_id, step_no)` 复合主键？"
      },
      "opts": [
        {
          "hu": "Rendezett lépéssorrendet és idempotens újrafuttatást garantál",
          "en": "Guarantees ordered step replay and idempotent retries",
          "zh": "保证步骤有序回放与重试幂等"
        },
        {
          "hu": "Törli a régi lépéseket",
          "en": "Auto-deletes old steps",
          "zh": "自动删除旧步骤"
        },
        {
          "hu": "Kiváltja a JSONB-t",
          "en": "Replaces JSONB",
          "zh": "替代 JSONB"
        }
      ],
      "ans": 0,
      "exp": {
        "hu": "Így hálózati újrapróbálkozás esetén sem duplikálódik ugyanaz a ReAct lépés.",
        "en": "Network retries can never duplicate an already-committed ReAct step.",
        "zh": "网络重试时绝不会重复记录同一步骤。"
      }
    }
  },
  {
    "id": "47-mcp-postgres-server",
    "num": 47,
    "track": "agentic",
    "tier": "free",
    "title": {
      "hu": "MCP PostgreSQL Tool Szerver: Read-Only & Explain Gate",
      "en": "MCP PostgreSQL Server: Read-Only & EXPLAIN Cost Gate",
      "zh": "MCP PostgreSQL 服务器：只读事务与 EXPLAIN 成本门禁"
    },
    "summary": {
      "hu": "Védj minden MCP `query_sql` eszközt `READ ONLY` tranzakcióval és előzetes `EXPLAIN (FORMAT JSON)` költségkorláttal.",
      "en": "Guard every MCP `query_sql` tool with a `READ ONLY` transaction and an `EXPLAIN (FORMAT JSON)` cost budget.",
      "zh": "为每个 MCP `query_sql` 工具加上只读事务与 `EXPLAIN (FORMAT JSON)` 成本预算门禁。"
    },
    "agenticNote": {
      "hu": "Egy jó MCP adatbázis-szerver először lefuttatja az `EXPLAIN`-t: ha a tervezett költség > 50 000, elutasítja a lekérdezést még futtatás előtt!",
      "en": "A hardened MCP server runs `EXPLAIN` first and rejects runaway plans over budget before executing them.",
      "zh": "加固版 MCP 服务器先执行 `EXPLAIN`，超预算的高危计划在真正运行前即被拦截。"
    },
    "code": "BEGIN TRANSACTION READ ONLY;\nSET LOCAL statement_timeout = '2000ms';\nSET LOCAL lock_timeout = '500ms';\n\n-- Step 1: Cost check before execution\nEXPLAIN (FORMAT JSON)\nSELECT station_code, temp_c FROM v_tenant_weather LIMIT 50;\n\n-- Step 2: Execute only when Total Cost < 50000\nSELECT station_code, temp_c FROM v_tenant_weather LIMIT 50;\nCOMMIT;",
    "steps": [
      {
        "line": 0,
        "state": [
          {
            "k": "tx_mode",
            "v": "READ ONLY"
          },
          {
            "k": "timeout",
            "v": "2000ms"
          }
        ],
        "out": [],
        "explain": {
          "hu": "A `BEGIN TRANSACTION READ ONLY` adatbázis-szinten elutasít minden rejtett INSERT/UPDATE/DROP próbálkozást.",
          "en": "`BEGIN TRANSACTION READ ONLY` rejects any injected DML/DDL inside the engine itself.",
          "zh": "`BEGIN TRANSACTION READ ONLY` 在引擎层拒绝一切隐蔽的写操作与 DDL。"
        }
      },
      {
        "line": 5,
        "state": [
          {
            "k": "total_cost",
            "v": "14.25 (< 50000 OK)"
          }
        ],
        "out": [
          "Plan Total Cost: 14.25 — APPROVED",
          "HILL | -7",
          "PARK | -2"
        ],
        "explain": {
          "hu": "Csak az alacsony költségű terv kap zöld utat — így egy rossz ágens-lekérdezés sem lassíthatja le a produkciót.",
          "en": "Only bounded-cost plans proceed, preventing an agent from triggering a cluster-wide slowdown.",
          "zh": "仅低成本计划放行，杜绝智能体拖慢生产集群。"
        }
      }
    ],
    "quiz": {
      "q": {
        "hu": "Miért futtatja az MCP szerver az `EXPLAIN (FORMAT JSON)`-t a tényleges lekérdezés előtt?",
        "en": "Why does an MCP SQL server run `EXPLAIN (FORMAT JSON)` before executing the query?",
        "zh": "为什么 MCP SQL 服务器要在正式执行前先运行 `EXPLAIN (FORMAT JSON)`？"
      },
      "opts": [
        {
          "hu": "Túl drága tervek elutasítására még a futtatás előtt",
          "en": "To reject overly expensive query plans before execution",
          "zh": "在真正执行前拦截成本过高的查询计划"
        },
        {
          "hu": "Adatok beszúrására",
          "en": "To insert rows",
          "zh": "用于插入数据"
        },
        {
          "hu": "Jelszó ellenőrzésére",
          "en": "To check passwords",
          "zh": "用于校验密码"
        }
      ],
      "ans": 0,
      "exp": {
        "hu": "Az `EXPLAIN` (ANALYZE nélkül) nem futtatja le a lekérdezést, mégis felfedi a várható költséget és a Seq Scan-eket.",
        "en": "`EXPLAIN` (without ANALYZE) inspects the plan cost without executing the query.",
        "zh": "不带 ANALYZE 的 `EXPLAIN` 不实际运行查询即可预估成本并识别全表扫描。"
      }
    }
  },
  {
    "id": "48-multi-agent-orchestration",
    "num": 48,
    "track": "agentic",
    "tier": "free",
    "title": {
      "hu": "Többágenses munkasor és PostgreSQL felügyelet",
      "en": "Multi-Agent Orchestration & Heartbeat Leases",
      "zh": "多智能体编排与心跳租约表"
    },
    "summary": {
      "hu": "Koordinálj Planner, SQL-Coder és Verifier ágenseket tranzakciós lease-ekkel és automatikus lejárt-feladat visszavétellel.",
      "en": "Coordinate Planner, SQL-Coder, and Verifier agents using transactional leases and stale-heartbeat recovery.",
      "zh": "利用事务租约与超时心跳回收机制协同规划、编码与验证多智能体。"
    },
    "agenticNote": {
      "hu": "Ha egy worker ágens leáll futás közben, a `lease_until < now()` lekérdezés automatikusan visszaadja a feladatot egy egészséges társának.",
      "en": "If a worker agent crashes mid-task, `lease_until < now()` automatically reclaims the job for a healthy peer.",
      "zh": "工作智能体中途崩溃时，`lease_until < now()` 自动回收任务交由健康节点接手。"
    },
    "code": "UPDATE agent_jobs\nSET status = 'running',\n    worker_id = 'verifier-02',\n    lease_until = now() + INTERVAL '45 seconds',\n    attempts = attempts + 1\nWHERE id = (\n  SELECT id FROM agent_jobs\n  WHERE (status = 'queued' OR (status = 'running' AND lease_until < now()))\n    AND attempts < 3\n  ORDER BY priority DESC, created_at ASC\n  FOR UPDATE SKIP LOCKED\n  LIMIT 1\n)\nRETURNING id, role_target, attempts;",
    "steps": [
      {
        "line": 7,
        "state": [
          {
            "k": "reclaim",
            "v": "queued OR expired lease"
          }
        ],
        "out": [],
        "explain": {
          "hu": "Egyetlen feltétel kezeli az új feladatokat és az összeomlott ágensek lejárt bérleteit is.",
          "en": "One predicate handles both fresh jobs and crashed workers whose lease expired.",
          "zh": "一条条件同时覆盖新任务与崩溃节点的过期租约。"
        }
      },
      {
        "line": 8,
        "state": [
          {
            "k": "dead_letter_guard",
            "v": "attempts < 3"
          }
        ],
        "out": [
          "id=512 | verifier | attempts=1"
        ],
        "explain": {
          "hu": "Az `attempts < 3` megakadályozza a végtelen újrapróbálkozást (poison pill védelem).",
          "en": "`attempts < 3` provides dead-letter protection against poison-pill tasks.",
          "zh": "`attempts < 3` 防止毒丸任务陷入无限重试死循环。"
        }
      }
    ],
    "quiz": {
      "q": {
        "hu": "Mire szolgál a `lease_until < now()` feltétel a multi-agent munkasorban?",
        "en": "What is the purpose of `lease_until < now()` in a multi-agent job queue?",
        "zh": "多智能体任务队列中 `lease_until < now()` 的作用是什么？"
      },
      "opts": [
        {
          "hu": "Visszaszerzi a feladatot összeomlott worker ágenstől",
          "en": "Reclaims tasks stuck on crashed worker agents",
          "zh": "回收因工作智能体崩溃而卡死的任务"
        },
        {
          "hu": "Törli az adatbázist",
          "en": "Drops the database",
          "zh": "清空数据库"
        },
        {
          "hu": "Csökkenti a prioritást",
          "en": "Lowers priority",
          "zh": "降低优先级"
        }
      ],
      "ans": 0,
      "exp": {
        "hu": "A lease-alapú visszavétel biztosítja a hibatűrő multi-agent futtatást külső üzenetbróker nélkül is.",
        "en": "Lease reclamation delivers fault-tolerant multi-agent orchestration inside plain Postgres.",
        "zh": "基于租约的自动回收让纯 Postgres 即可实现高可用多智能体编排。"
      }
    }
  },
  {
    "id": "49-self-healing-verifier",
    "num": 49,
    "track": "agentic",
    "tier": "free",
    "title": {
      "hu": "Compiler/Test-in-the-Loop önjavító SQL pipeline",
      "en": "Test-in-the-Loop Self-Healing SQL Migration Loop",
      "zh": "测试闭环（pg_prove）自修复 SQL 流水线"
    },
    "summary": {
      "hu": "Futtass minden ágens-generált migrációt egy `ROLLBACK`-olt próba-tranzakcióban + `pg_prove`-val élesítés előtt.",
      "en": "Dry-run every agent-authored migration inside a rolled-back transaction plus `pg_prove` before merge.",
      "zh": "在合并前将智能体编写的迁移脚本放入回滚沙箱事务并运行 `pg_prove` 验证。"
    },
    "agenticNote": {
      "hu": "A PostgreSQL tranzakcionális DDL-t támogat! Ez azt jelenti, hogy a `CREATE TABLE`/`ALTER TABLE` is visszagörgethető, ha a `pg_prove` hibát talál!",
      "en": "PostgreSQL supports transactional DDL! Even `CREATE TABLE` and `ALTER TABLE` roll back cleanly if `pg_prove` fails.",
      "zh": "PostgreSQL 支持事务型 DDL！只要 `pg_prove` 断言失败，连建表改表都会完整回滚。"
    },
    "code": "BEGIN;\n  -- 1. Apply agent-proposed DDL patch\n  ALTER TABLE weather_readings ADD COLUMN IF NOT EXISTS quality_score SMALLINT DEFAULT 100;\n  -- 2. Verify with pgTAP assertions\n  SELECT has_column('public', 'weather_readings', 'quality_score', 'column exists');\n  -- 3. Dry-run ends cleanly; feed any SQLSTATE error back to the agent\nROLLBACK;",
    "steps": [
      {
        "line": 2,
        "state": [
          {
            "k": "tx_ddl",
            "v": "transactional ALTER TABLE"
          }
        ],
        "out": [],
        "explain": {
          "hu": "PostgreSQL-ben a DDL utasítások tranzakcióban futnak — ellentétben sok más adatbázissal, amelyek implicit COMMIT-ot tesznek.",
          "en": "Unlike databases that implicitly commit DDL, PostgreSQL lets you test schema edits inside a transaction.",
          "zh": "不同于隐式提交 DDL 的数据库，PostgreSQL 允许在事务内安全试跑表结构变更。"
        }
      },
      {
        "line": 4,
        "state": [
          {
            "k": "verifier",
            "v": "pgTAP assertion -> SQLSTATE"
          }
        ],
        "out": [
          "ok 1 - column exists",
          "ROLLBACK"
        ],
        "explain": {
          "hu": "Hiba esetén a pontos `SQLSTATE` (pl. `42703`, `23505`) visszakerül az ágenshez az önjavító körben.",
          "en": "On failure, the exact `SQLSTATE` error feeds straight back into the agent's self-healing retry loop.",
          "zh": "失败时将精确的 `SQLSTATE` 错误码反馈给智能体触发自动修复。"
        }
      }
    ],
    "quiz": {
      "q": {
        "hu": "Miért különleges a PostgreSQL az önjavító migrációs ágensek számára?",
        "en": "Why is PostgreSQL uniquely suited for self-healing migration agents?",
        "zh": "为什么 PostgreSQL 特别适合自修复迁移智能体？"
      },
      "opts": [
        {
          "hu": "Támogatja a tranzakcionális DDL-t (a sémaváltozás is ROLLBACK-olható)",
          "en": "It supports transactional DDL so schema changes can be dry-run and rolled back",
          "zh": "支持事务型 DDL，表结构变更可完整试跑并回滚"
        },
        {
          "hu": "Nincsenek hibaüzenetei",
          "en": "It has no error codes",
          "zh": "没有错误码"
        },
        {
          "hu": "Automatikusan átírja a hibás SQL-t",
          "en": "It rewrites bad SQL automatically",
          "zh": "会自动改写错误 SQL"
        }
      ],
      "ans": 0,
      "exp": {
        "hu": "A tranzakcionális DDL lehetővé teszi a 100%-ban kockázatmentes dry-run ellenőrzést.",
        "en": "Transactional DDL unlocks zero-risk dry-run validation before touching production.",
        "zh": "事务型 DDL 带来零风险预演校验能力。"
      }
    }
  },
  {
    "id": "50-pro-local-vector-rag",
    "num": 50,
    "track": "agentic",
    "tier": "pro",
    "title": {
      "hu": "[PRO] Helyi Vector RAG: pgvector + Iterative Scan + RLS",
      "en": "[PRO] Local Vector RAG: pgvector + Iterative Scan + RLS",
      "zh": "[PRO] 本地向量 RAG：pgvector 迭代扫描 + RLS 租户过滤"
    },
    "summary": {
      "hu": "Oldd meg a szűrt vektoros keresés (filtered ANN) klasszikus csapdáját a `pgvector 0.8` `hnsw.iterative_scan` segítségével.",
      "en": "Solve the filtered-ANN recall drop using `pgvector 0.8` `hnsw.iterative_scan` combined with tenant RLS.",
      "zh": "结合 `pgvector 0.8` 迭代扫描与租户 RLS，彻底解决带过滤条件的向量召回骤降难题。"
    },
    "agenticNote": {
      "hu": "Iteratív szkennelés nélkül egy szigorú `WHERE tenant_id = ...` szűrő üres eredményt adhat a HNSW-ből — a `relaxed_order` garantálja a kért Top-K-t!",
      "en": "Without iterative scans, selective `tenant_id` filters can starve HNSW results — `hnsw.iterative_scan = relaxed_order` guarantees full Top-K recall.",
      "zh": "无迭代扫描时强租户过滤会导致 HNSW 返回结果不足，开启 `relaxed_order` 可稳定找满 Top-K。"
    },
    "code": "BEGIN TRANSACTION READ ONLY;\nSET LOCAL app.tenant_id = '9b1deb4d-3b7d-4bad-9bdd-2b0d7b3dcb6d';\nSET LOCAL hnsw.iterative_scan = relaxed_order;\nSET LOCAL hnsw.ef_search = 100;\n\nSELECT id, content, 1 - (embedding <=> $1::vector) AS similarity\nFROM knowledge_chunks\nWHERE doc_type = 'runbook'\nORDER BY embedding <=> $1::vector\nLIMIT 5;\nCOMMIT;",
    "steps": [
      {
        "line": 2,
        "state": [
          {
            "k": "pgvector_0_8",
            "v": "hnsw.iterative_scan = relaxed_order"
          }
        ],
        "out": [],
        "explain": {
          "hu": "Ha az első HNSW jelöltek kiesnek a `tenant_id` vagy `doc_type` szűrőn, a pgvector automatikusan tovább bővíti a keresést.",
          "en": "When initial HNSW candidates fail RLS or metadata filters, pgvector automatically keeps scanning until 5 hits are found.",
          "zh": "当首批 HNSW 候选被 RLS 或元数据条件滤除时，pgvector 自动继续扩展扫描直至凑满 5 条。"
        }
      },
      {
        "line": 5,
        "state": [
          {
            "k": "recall",
            "v": "5/5 tenant-safe hits"
          }
        ],
        "out": [
          "id=88 | Runbook: PITR Recovery | sim=0.91",
          "id=91 | Runbook: Zero-Downtime DDL | sim=0.87"
        ],
        "explain": {
          "hu": "Teljes bérlői biztonság + magas vektoros visszahívás 100% lokálisan, felhős vektor-SaaS nélkül.",
          "en": "Full tenant isolation plus high vector recall 100% locally with zero cloud vector SaaS.",
          "zh": "100% 本地闭环，零外部向量云服务即可实现租户隔离与高召回。"
        }
      }
    ],
    "quiz": {
      "q": {
        "hu": "Milyen problémát old meg a `SET LOCAL hnsw.iterative_scan = relaxed_order`?",
        "en": "What problem does `SET LOCAL hnsw.iterative_scan = relaxed_order` solve?",
        "zh": "`SET LOCAL hnsw.iterative_scan = relaxed_order` 解决了什么问题？"
      },
      "opts": [
        {
          "hu": "Megelőzi, hogy a szigorú WHERE/RLS szűrők miatt kevesebb mint LIMIT találat térjen vissza",
          "en": "Prevents selective WHERE/RLS filters from returning fewer than LIMIT vector hits",
          "zh": "防止严格 WHERE/RLS 过滤导致向量返回结果少于 LIMIT"
        },
        {
          "hu": "Törli a duplikátumokat",
          "en": "Deletes duplicates",
          "zh": "删除重复向量"
        },
        {
          "hu": "Képeket tömörít",
          "en": "Compresses images",
          "zh": "压缩图片"
        }
      ],
      "ans": 0,
      "exp": {
        "hu": "A `pgvector 0.8` iteratív szkennelése az ipari megoldás a szűrt vektoros RAG keresésekre.",
        "en": "pgvector 0.8 iterative scans are the production solution for filtered vector RAG.",
        "zh": "pgvector 0.8 迭代扫描是带条件过滤向量 RAG 的生产级标准方案。"
      }
    }
  },
  {
    "id": "51-pro-sandboxed-sql",
    "num": 51,
    "track": "agentic",
    "tier": "pro",
    "title": {
      "hu": "[PRO] Zero-Trust SQL Sandbox: Statement, Memory & Row Caps",
      "en": "[PRO] Zero-Trust SQL Sandbox: Time, Memory & Row Budgets",
      "zh": "[PRO] 零信任 SQL 沙箱：超时、内存与行数配额"
    },
    "summary": {
      "hu": "Állíts fel többrétegű erőforrás-korlátot nem megbízható LLM-által generált SQL lekérdezések futtatásához.",
      "en": "Enforce multi-layer resource guardrails for running untrusted LLM-generated SQL safely.",
      "zh": "为不可信大模型生成的 SQL 构建多层资源配额与零信任隔离沙箱。"
    },
    "agenticNote": {
      "hu": "A `work_mem`, `temp_file_limit`, `statement_timeout`, `idle_in_transaction_session_timeout` és read-only tranzakció együtt zárják be a DoS támadási felületet.",
      "en": "Combining `work_mem`, `temp_file_limit`, `statement_timeout`, and `READ ONLY` closes SQL DoS vectors.",
      "zh": "联合限制 `work_mem`、`temp_file_limit`、`statement_timeout` 与只读事务，全面封堵 SQL 拒绝服务攻击面。"
    },
    "code": "BEGIN TRANSACTION READ ONLY;\nSET LOCAL statement_timeout = '1500ms';\nSET LOCAL lock_timeout = '300ms';\nSET LOCAL work_mem = '8MB';\nSET LOCAL temp_file_limit = '32MB';\n\nSELECT * FROM (\n  -- Untrusted agent query wrapped with hard outer row cap:\n  SELECT station_code, temp_c FROM v_tenant_weather ORDER BY temp_c DESC NULLS LAST\n) AS sandboxed_subq\nLIMIT 200;\nCOMMIT;",
    "steps": [
      {
        "line": 4,
        "state": [
          {
            "k": "temp_file_limit",
            "v": "32MB hard cap"
          }
        ],
        "out": [],
        "explain": {
          "hu": "A `temp_file_limit` megakadályozza, hogy egy elszabadult rendezés vagy hash-join teleírja a szerver lemezét.",
          "en": "`temp_file_limit` stops a runaway sort or hash join from filling the server's disk.",
          "zh": "`temp_file_limit` 防止失控排序或哈希连接打满服务器磁盘。"
        }
      },
      {
        "line": 10,
        "state": [
          {
            "k": "row_cap",
            "v": "outer LIMIT 200"
          }
        ],
        "out": [
          "Rows returned: 3 (capped <= 200)",
          "Temp disk used: 0 KB"
        ],
        "explain": {
          "hu": "A külső `LIMIT 200` keret akkor is védi a hálózatot és a tokenkeretet, ha az ágens elfelejtett LIMIT-et írni.",
          "en": "An outer `LIMIT 200` wrapper protects bandwidth and token budgets even if the agent omitted LIMIT.",
          "zh": "外层硬性 `LIMIT 200` 包裹，即使智能体忘写分页也不会撑爆网络和上下文。"
        }
      }
    ],
    "quiz": {
      "q": {
        "hu": "Melyik PostgreSQL beállítás akadályozza meg, hogy egy rossz lekérdezés ideiglenes fájlokkal megtöltse a lemezt?",
        "en": "Which PostgreSQL setting stops a runaway query from filling disk with temporary sort files?",
        "zh": "哪个 PostgreSQL 参数能阻止失控查询用临时排序文件写满磁盘？"
      },
      "opts": [
        {
          "hu": "temp_file_limit",
          "en": "temp_file_limit",
          "zh": "temp_file_limit"
        },
        {
          "hu": "max_connections",
          "en": "max_connections",
          "zh": "max_connections"
        },
        {
          "hu": "shared_buffers",
          "en": "shared_buffers",
          "zh": "shared_buffers"
        }
      ],
      "ans": 0,
      "exp": {
        "hu": "A `temp_file_limit` azonnal megszakítja a lekérdezést, amint a temp fájlok elérik a küszöböt.",
        "en": "`temp_file_limit` cancels any query exceeding its temporary disk spill quota.",
        "zh": "`temp_file_limit` 在临时磁盘溢出超限时立即中止查询。"
      }
    }
  },
  {
    "id": "52-pro-fdw-federation",
    "num": 52,
    "track": "extensions",
    "tier": "pro",
    "title": {
      "hu": "[PRO] Adatfederáció: postgres_fdw és Parquet/Analytics híd",
      "en": "[PRO] Data Federation with postgres_fdw & Pushdown",
      "zh": "[PRO] 联邦查询：postgres_fdw 与谓词下推"
    },
    "summary": {
      "hu": "Kapcsolj össze elosztott PostgreSQL shardokat és külső analitikai tárolókat `postgres_fdw` segítségével.",
      "en": "Federate across distributed PostgreSQL shards and remote analytical stores with predicate pushdown.",
      "zh": "使用 `postgres_fdw` 跨分片与远程分析库执行带谓词下推的联邦查询。"
    },
    "agenticNote": {
      "hu": "Egy vállalati analitikai ágens egyetlen SQL felületről kérdezhet le régiós adatbázisokat anélkül, hogy külön API klienseket kellene írnia.",
      "en": "Enterprise analytics agents query regional clusters through one SQL surface with `use_remote_estimate` pushdown.",
      "zh": "企业分析智能体通过统一 SQL 接口查询跨区集群，无需维护多套胶水 API。"
    },
    "code": "CREATE EXTENSION IF NOT EXISTS postgres_fdw;\nCREATE SERVER eu_analytics FOREIGN DATA WRAPPER postgres_fdw\n  OPTIONS (host 'eu-ro.internal', dbname 'telemetry', use_remote_estimate 'true');\n\nIMPORT FOREIGN SCHEMA public LIMIT TO (regional_weather)\n  FROM SERVER eu_analytics INTO remote_eu;",
    "steps": [
      {
        "line": 2,
        "state": [
          {
            "k": "option",
            "v": "use_remote_estimate = true"
          }
        ],
        "out": [],
        "explain": {
          "hu": "A `use_remote_estimate` lekéri a távoli tervező statisztikáit, így a WHERE és JOIN letolható a távoli szerverre.",
          "en": "`use_remote_estimate` consults remote planner stats so filters and joins push down over the wire.",
          "zh": "`use_remote_estimate` 获取远端优化器统计信息，实现高效过滤与连接下推。"
        }
      },
      {
        "line": 4,
        "state": [
          {
            "k": "schema",
            "v": "remote_eu.regional_weather"
          }
        ],
        "out": [
          "CREATE SERVER",
          "IMPORT FOREIGN SCHEMA"
        ],
        "explain": {
          "hu": "Az `IMPORT FOREIGN SCHEMA` automatikusan tükrözi a távoli tábla típusait kézi definíció nélkül.",
          "en": "`IMPORT FOREIGN SCHEMA` imports exact remote column definitions automatically.",
          "zh": "`IMPORT FOREIGN SCHEMA` 自动导入远端精确表结构，减少手工同步误差。"
        }
      }
    ],
    "quiz": {
      "q": {
        "hu": "Mit javít a `use_remote_estimate 'true'` opció `postgres_fdw` szervernél?",
        "en": "What does `use_remote_estimate 'true'` improve on a `postgres_fdw` server?",
        "zh": "`postgres_fdw` 的 `use_remote_estimate 'true'` 优化了什么？"
      },
      "opts": [
        {
          "hu": "Pontosabb távoli költségbecslést ad a jobb JOIN/WHERE letoláshoz",
          "en": "Provides accurate remote planner cost estimates for better pushdown decisions",
          "zh": "获取更准确的远端成本估算以优化下推决策"
        },
        {
          "hu": "Titkosítja a jelszót",
          "en": "Encrypts passwords",
          "zh": "加密密码"
        },
        {
          "hu": "Helyben tárolja a teljes táblát",
          "en": "Copies the whole table locally",
          "zh": "将整表复制到本地"
        }
      ],
      "ans": 0,
      "exp": {
        "hu": "Pontos becsléssel a Postgres elkerüli, hogy millió sort húzzon át a hálózaton helyi szűréshez.",
        "en": "Accurate remote estimates prevent pulling millions of unfiltered rows across the network.",
        "zh": "准确估算避免将百万级未过滤数据拉回本地处理。"
      }
    }
  },
  {
    "id": "53-pro-high-throughput-tuning",
    "num": 53,
    "track": "extensions",
    "tier": "pro",
    "title": {
      "hu": "[PRO] Ipari hangolás: WAL, Checkpoint és Parallel Query",
      "en": "[PRO] Industrial Tuning: WAL, Checkpoints & Parallel Query",
      "zh": "[PRO] 工业级调优：WAL、检查点与并行查询"
    },
    "summary": {
      "hu": "Hangold a `shared_buffers`, `max_wal_size`, `checkpoint_completion_target` és párhuzamos workereket éles terhelésre.",
      "en": "Tune `shared_buffers`, `max_wal_size`, `checkpoint_completion_target`, and parallel workers for sustained throughput.",
      "zh": "针对持续高吞吐调优共享缓冲池、WAL 大小、检查点平滑度与并行工作进程。"
    },
    "agenticNote": {
      "hu": "Az infrastruktúra-audit ágensek a `pg_settings` és `pg_stat_bgwriter` összevetésével detektálják a checkpoint I/O tüskéket.",
      "en": "Infrastructure-audit agents correlate `pg_settings` with `pg_stat_checkpointer` to eliminate I/O spikes.",
      "zh": "基础设施审计智能体联动分析 `pg_settings` 与 `pg_stat_checkpointer`，消除检查点 IO 抖动。"
    },
    "code": "-- PostgreSQL 17 dedicated pg_stat_checkpointer view:\nSELECT\n  num_timed,\n  num_requested,\n  ROUND(write_time::numeric / 1000.0, 2) AS write_sec,\n  buffers_written\nFROM pg_stat_checkpointer;\n\nSHOW max_wal_size;\nSHOW checkpoint_completion_target;",
    "steps": [
      {
        "line": 0,
        "state": [
          {
            "k": "pg17_view",
            "v": "pg_stat_checkpointer"
          }
        ],
        "out": [],
        "explain": {
          "hu": "A PostgreSQL 17 külön `pg_stat_checkpointer` nézetbe választotta le a checkpoint metrikákat a `pg_stat_bgwriter`-ből.",
          "en": "PostgreSQL 17 separates checkpointer metrics into a dedicated `pg_stat_checkpointer` view.",
          "zh": "PostgreSQL 17 将检查点统计独立拆分为 `pg_stat_checkpointer` 视图。"
        }
      },
      {
        "line": 3,
        "state": [
          {
            "k": "health_ratio",
            "v": "num_timed >> num_requested"
          }
        ],
        "out": [
          "num_timed=48 | num_requested=1 | write_sec=12.40 | buffers=18400"
        ],
        "explain": {
          "hu": "Ha `num_requested` magas, növeld a `max_wal_size` értéket, hogy a checkpointok ütemezetten (`num_timed`), simán fussanak!",
          "en": "If `num_requested` dominates, raise `max_wal_size` so checkpoints stay smooth and timed.",
          "zh": "若 `num_requested` 偏高，应调大 `max_wal_size`，让检查点平滑按定时触发。"
        }
      }
    ],
    "quiz": {
      "q": {
        "hu": "Mit jelez, ha a `pg_stat_checkpointer` nézetben a `num_requested` sokkal nagyobb, mint a `num_timed`?",
        "en": "In `pg_stat_checkpointer`, what does `num_requested >> num_timed` usually signal?",
        "zh": "`pg_stat_checkpointer` 中 `num_requested` 远大于 `num_timed` 通常说明什么？"
      },
      "opts": [
        {
          "hu": "A `max_wal_size` túl kicsi az írási terheléshez, korai checkpointok kényszerülnek ki",
          "en": "`max_wal_size` is too small for write volume, forcing frequent early checkpoints",
          "zh": "`max_wal_size` 相对写入量偏小，频繁触发强制检查点"
        },
        {
          "hu": "Nincs elég CPU mag",
          "en": "Not enough CPU cores",
          "zh": "CPU 核心不足"
        },
        {
          "hu": "Az adatbázis csak olvasható",
          "en": "Database is read-only",
          "zh": "数据库处于只读模式"
        }
      ],
      "ans": 0,
      "exp": {
        "hu": "A `max_wal_size` növelése és a `checkpoint_completion_target = 0.9` kisimítja az éles I/O csúcsokat.",
        "en": "Raising `max_wal_size` with `checkpoint_completion_target = 0.9` smooths production I/O spikes.",
        "zh": "调大 `max_wal_size` 并将 `checkpoint_completion_target` 设为 0.9 可显著平滑写入尖峰。"
      }
    }
  },
  {
    "id": "54-pro-autonomous-repo-auditor",
    "num": 54,
    "track": "extensions",
    "tier": "pro",
    "title": {
      "hu": "[PRO] Capstone: Autonóm PostgreSQL Repo & Séma Auditor",
      "en": "[PRO] Capstone: Autonomous PostgreSQL Schema & Repo Auditor",
      "zh": "[PRO] 终极实战：自主 PostgreSQL 仓库与模式审计智能体"
    },
    "summary": {
      "hu": "Egyetlen katalogus-lekérdezéssel auditálj teljes adatbázisokat: index nélküli FK-k, RLS nélküli multi-tenant táblák és felesleges indexek.",
      "en": "Audit entire repositories & schemas in one diagnostic pass: unindexed FKs, missing RLS, and unused indexes.",
      "zh": "一条诊断查询全面审计全库隐患：缺索引外键、未启用 RLS 的多租户表与零使用冗余索引。"
    },
    "agenticNote": {
      "hu": "Ez a záró modul egyesíti a teljes akadémiát: a Repo Auditor ágens lefuttatja a katalogus-ellenőrzést, migrációs PR-t generál, és `pg_prove`-val hitelesíti!",
      "en": "This capstone unites the whole academy: the Repo Auditor inspects catalogs, opens a migration PR, and verifies it via `pg_prove`!",
      "zh": "本终极实战贯通全院技能：仓库审计智能体扫描系统目录、生成迁移 PR 并用 `pg_prove` 闭环验证！"
    },
    "code": "WITH unindexed_fks AS (\n  SELECT conrelid::regclass::text AS tbl, conname AS finding, 'UNINDEXED_FK' AS severity\n  FROM pg_constraint c\n  WHERE contype = 'f'\n    AND NOT EXISTS (\n      SELECT 1 FROM pg_index i\n      WHERE i.indrelid = c.conrelid AND i.indkey::int2[] @> c.conkey\n    )\n), unused_idx AS (\n  SELECT relname AS tbl, indexrelname AS finding, 'UNUSED_INDEX' AS severity\n  FROM pg_stat_user_indexes\n  WHERE idx_scan = 0 AND indexrelname NOT LIKE '%_pkey'\n)\nSELECT * FROM unindexed_fks\nUNION ALL\nSELECT * FROM unused_idx\nORDER BY severity, tbl;",
    "steps": [
      {
        "line": 0,
        "state": [
          {
            "k": "audit_1",
            "v": "Unindexed Foreign Keys"
          }
        ],
        "out": [],
        "explain": {
          "hu": "A `pg_constraint` és `pg_index` összevetése azonnal kiszúrja az index nélküli idegen kulcsokat, amelyek lassú DELETE zárolást okoznak.",
          "en": "Cross-checking `pg_constraint` against `pg_index` catches unindexed foreign keys that stall parent DELETEs.",
          "zh": "交叉比对 `pg_constraint` 与 `pg_index` 揪出缺失索引的外键，避免父表删除触发全表锁。"
        }
      },
      {
        "line": 8,
        "state": [
          {
            "k": "audit_2",
            "v": "Zero-scan Unused Indexes"
          }
        ],
        "out": [],
        "explain": {
          "hu": "A `pg_stat_user_indexes` kiszűri a 0-szor olvasott, csak írást lassító felesleges indexeket.",
          "en": "`pg_stat_user_indexes` flags zero-scan indexes wasting RAM and write amplification.",
          "zh": "`pg_stat_user_indexes` 识别零命中的冗余索引，减少内存与写放大浪费。"
        }
      },
      {
        "line": 13,
        "state": [
          {
            "k": "report",
            "v": "2 actionable PR findings"
          }
        ],
        "out": [
          "weather_readings | fk_station_id | UNINDEXED_FK",
          "legacy_logs | idx_old_tag | UNUSED_INDEX"
        ],
        "explain": {
          "hu": "A strukturált eredményből az Autonóm Repo Auditor azonnal elkészíti a zero-downtime `CONCURRENTLY` migrációs javítást!",
          "en": "The Autonomous Repo Auditor turns these structured findings directly into a zero-downtime `CONCURRENTLY` PR!",
          "zh": "自主仓库审计智能体直接据此生成零停机 `CONCURRENTLY` 迁移修复 PR！"
        }
      }
    ],
    "quiz": {
      "q": {
        "hu": "Miért veszélyes egy index nélküli `FOREIGN KEY` nagy éles táblán?",
        "en": "Why is an unindexed `FOREIGN KEY` dangerous on a large production table?",
        "zh": "为什么大表上缺失索引的外键非常危险？"
      },
      "opts": [
        {
          "hu": "A szülő sor törlése/frissítése teljes gyermek-tábla szkennelést kényszerít ki",
          "en": "Deleting or updating a parent row forces a full sequential scan of the child table",
          "zh": "删除或更新父表行时会触发子表全表扫描"
        },
        {
          "hu": "Megakadályozza a SELECT-et",
          "en": "Prevents SELECT",
          "zh": "阻止 SELECT"
        },
        {
          "hu": "Törli az idegen kulcsot",
          "en": "Drops the foreign key",
          "zh": "会自动删除外键"
        }
      ],
      "ans": 0,
      "exp": {
        "hu": "A PostgreSQL nem hoz létre automatikusan indexet az idegen kulcsokra — mindig auditáld őket!",
        "en": "PostgreSQL does not auto-index foreign key columns — automated repo auditing catches them early.",
        "zh": "PostgreSQL 不会自动为外键建索引，自动化仓库审计能第一时间发现隐患。"
      }
    }
  }
];
window.ACADEMY_LESSONS = [...window.ACADEMY_LESSONS_PART1, ...window.ACADEMY_LESSONS_PART2];
