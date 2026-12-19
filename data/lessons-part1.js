window.ACADEMY_LESSONS_PART1 = [
  {
    "id": "01-select-from",
    "num": 1,
    "track": "foundations",
    "tier": "free",
    "title": {
      "hu": "SELECT, FROM és az első lekérdezés",
      "en": "SELECT, FROM & Your First Query",
      "zh": "SELECT、FROM 与第一条查询"
    },
    "summary": {
      "hu": "Kérdezz le konkrét oszlopokat és számított kifejezéseket PostgreSQL 17-ben SELECT * nélkül.",
      "en": "Project explicit columns and computed expressions in PostgreSQL 17 without SELECT *.",
      "zh": "在 PostgreSQL 17 中显式投影列与计算表达式，避免滥用 SELECT *。"
    },
    "agenticNote": {
      "hu": "Az AI ágenseknek mindig explicit oszloplistával kell lekérdezniük, hogy ne töltsék fel felesleges tokenekkel a kontextusablakot.",
      "en": "AI agents should always specify explicit column lists to prevent schema drift and wasted context tokens.",
      "zh": "AI 智能体必须显式指定查询列，防止模式漂移并节省上下文 Token。"
    },
    "code": "SELECT\n  station_name,\n  temp_c,\n  ROUND(temp_c * 9.0 / 5.0 + 32, 1) AS temp_f\nFROM weather_readings\nLIMIT 5;",
    "steps": [
      {
        "line": 4,
        "state": [
          {
            "k": "clause",
            "v": "FROM weather_readings"
          },
          {
            "k": "rows_scanned",
            "v": "120"
          }
        ],
        "out": [],
        "explain": {
          "hu": "A SQL logikai végrehajtása a FROM záradékkal kezdődik: a PostgreSQL megnyitja a weather_readings táblát.",
          "en": "Logical SQL execution starts at FROM: PostgreSQL resolves the weather_readings relation first.",
          "zh": "SQL 逻辑执行从 FROM 开始：PostgreSQL 先定位 weather_readings 表。"
        }
      },
      {
        "line": 3,
        "state": [
          {
            "k": "computed",
            "v": "temp_f = 68.0"
          },
          {
            "k": "type",
            "v": "NUMERIC"
          }
        ],
        "out": [],
        "explain": {
          "hu": "A SELECT kiértékeli a Celsius → Fahrenheit konverziót és elnevezi temp_f aliasszal.",
          "en": "SELECT evaluates the Celsius-to-Fahrenheit expression and binds the temp_f alias.",
          "zh": "SELECT 计算摄氏转华氏表达式，并赋予 temp_f 别名。"
        }
      },
      {
        "line": 5,
        "state": [
          {
            "k": "returned",
            "v": "5 rows"
          }
        ],
        "out": [
          "Hill | -7 | 19.4",
          "Park | -2 | 28.4"
        ],
        "explain": {
          "hu": "A LIMIT 5 korlátozza a visszaadott sorok számát, védve a kliens és az ágens memóriáját.",
          "en": "LIMIT 5 caps the result set, protecting both application memory and agent token budgets.",
          "zh": "LIMIT 5 限制返回行数，保护客户端内存和智能体 Token 预算。"
        }
      }
    ],
    "quiz": {
      "q": {
        "hu": "Melyik záradékot értékeli ki logikailag először a PostgreSQL?",
        "en": "Which clause does PostgreSQL logically evaluate first?",
        "zh": "PostgreSQL 逻辑上最先评估哪个子句？"
      },
      "opts": [
        {
          "hu": "SELECT",
          "en": "SELECT",
          "zh": "SELECT"
        },
        {
          "hu": "FROM",
          "en": "FROM",
          "zh": "FROM"
        },
        {
          "hu": "LIMIT",
          "en": "LIMIT",
          "zh": "LIMIT"
        }
      ],
      "ans": 1,
      "exp": {
        "hu": "A FROM jelöli ki a forrástáblát, mielőtt a SELECT az oszlopokat kivetítené.",
        "en": "FROM identifies the source relation before SELECT projects columns.",
        "zh": "FROM 先确定数据源表，SELECT 随后投影列。"
      }
    }
  },
  {
    "id": "02-where-filtering",
    "num": 2,
    "track": "foundations",
    "tier": "free",
    "title": {
      "hu": "WHERE szűrés és sargable predikátumok",
      "en": "WHERE Filtering & Sargable Predicates",
      "zh": "WHERE 过滤与可索引谓词"
    },
    "summary": {
      "hu": "Szűrj sorokat BETWEEN, IN és index-barát tartományfeltételekkel.",
      "en": "Filter rows with BETWEEN, IN, and index-friendly range predicates.",
      "zh": "使用 BETWEEN、IN 与对索引友好的范围条件过滤数据行。"
    },
    "agenticNote": {
      "hu": "A sargable WHERE feltételek (oszlopra nem hívunk függvényt) teszik lehetővé, hogy az ágens lekérdezései milliszekundumok alatt fussanak le.",
      "en": "Sargable predicates keep agent-generated SQL fast by letting PostgreSQL use B-tree indexes.",
      "zh": "可索引谓词（不对列包裹函数）让智能体生成的 SQL 能直接命中 B-Tree 索引。"
    },
    "code": "SELECT id, station_name, temp_c\nFROM weather_readings\nWHERE recorded_at >= TIMESTAMPTZ '2026-01-01 00:00+00'\n  AND recorded_at <  TIMESTAMPTZ '2026-02-01 00:00+00'\n  AND region IN ('North', 'Highland');",
    "steps": [
      {
        "line": 2,
        "state": [
          {
            "k": "index_scan",
            "v": "idx_recorded_at"
          }
        ],
        "out": [],
        "explain": {
          "hu": "A nyers oszlopösszehasonlítás (>=) megőrzi az index használhatóságát, szemben a DATE_TRUNC(recorded_at) hívással.",
          "en": "Comparing the bare column with >= preserves B-tree index usage, unlike wrapping it in a function.",
          "zh": "直接比较原列 >= 可保留索引扫描，而包裹函数会使索引失效。"
        }
      },
      {
        "line": 3,
        "state": [
          {
            "k": "range",
            "v": "[Jan 1, Feb 1)"
          }
        ],
        "out": [],
        "explain": {
          "hu": "A félig nyitott tartomány (< Feb 1) pontosan kezeli az ezredmásodperceket és az időzónákat.",
          "en": "Half-open ranges (< Feb 1) avoid midnight boundary bugs with microsecond timestamps.",
          "zh": "左闭右开区间避免微秒级时间戳的午夜边界遗漏。"
        }
      },
      {
        "line": 4,
        "state": [
          {
            "k": "matched_rows",
            "v": "42"
          }
        ],
        "out": [
          "104 | Hill | -7",
          "105 | Ridge | -4"
        ],
        "explain": {
          "hu": "Az IN operátor tiszta tagsági szűrést végez a régiók listáján.",
          "en": "The IN predicate cleanly filters membership across allowed regions.",
          "zh": "IN 运算符高效筛选允许的区域集合。"
        }
      }
    ],
    "quiz": {
      "q": {
        "hu": "Miért jobb a `recorded_at >= '2026-01-01'` mint az `EXTRACT(YEAR FROM recorded_at) = 2026`?",
        "en": "Why is `recorded_at >= '2026-01-01'` better than `EXTRACT(YEAR FROM recorded_at) = 2026`?",
        "zh": "为何 `recorded_at >= '2026-01-01'` 优于 `EXTRACT(YEAR FROM recorded_at) = 2026`？"
      },
      "opts": [
        {
          "hu": "Használhatja a B-tree indexet (sargable)",
          "en": "It can use a B-tree index (sargable)",
          "zh": "它可以命中 B-Tree 索引（可索引）"
        },
        {
          "hu": "Kevesebb karaktert tartalmaz",
          "en": "It has fewer characters",
          "zh": "字符更少"
        },
        {
          "hu": "Az EXTRACT nem létezik Postgresben",
          "en": "EXTRACT does not exist in Postgres",
          "zh": "Postgres 中不存在 EXTRACT"
        }
      ],
      "ans": 0,
      "exp": {
        "hu": "Függvényhívás az indexelt oszlopon általában megakadályozza a normál B-tree index használatát.",
        "en": "Wrapping an indexed column in a function usually prevents standard B-tree index scans.",
        "zh": "对索引列调用函数通常会阻止常规 B-Tree 索引扫描。"
      }
    }
  },
  {
    "id": "03-three-valued-null",
    "num": 3,
    "track": "foundations",
    "tier": "free",
    "title": {
      "hu": "Háromértékű logika: NULL, IS NOT NULL és COALESCE",
      "en": "Three-Valued Logic: NULL, IS NOT NULL & COALESCE",
      "zh": "三值逻辑：NULL、IS NOT NULL 与 COALESCE"
    },
    "summary": {
      "hu": "Értsd meg, miért UNKNOWN a `NULL = NULL`, és hogyan kezeld biztonságosan az offline szenzorokat.",
      "en": "Master why `NULL = NULL` evaluates to UNKNOWN and handle missing readings safely.",
      "zh": "理解为何 `NULL = NULL` 为 UNKNOWN，安全处理缺失读数。"
    },
    "agenticNote": {
      "hu": "A legtöbb SQL-alapú AI hallucináció hibás NULL-összehasonlításból vagy vak `COALESCE(temp, 0)` helyettesítésből fakad.",
      "en": "Most SQL agent bugs stem from `= NULL` comparisons or blindly turning missing values into 0.",
      "zh": "大多数 SQL 智能体缺陷源于 `= NULL` 判断或盲目用 0 替代 NULL。"
    },
    "code": "SELECT\n  station_name,\n  temp_c,\n  CASE WHEN temp_c IS NULL THEN 'OFFLINE' ELSE 'ONLINE' END AS status,\n  COALESCE(temp_c::text || '°C', 'NO_SIGNAL') AS display_label\nFROM weather_readings\nWHERE temp_c IS NOT NULL OR station_name = 'Lake';",
    "steps": [
      {
        "line": 3,
        "state": [
          {
            "k": "Lake.temp_c",
            "v": "NULL"
          },
          {
            "k": "status",
            "v": "'OFFLINE'"
          }
        ],
        "out": [],
        "explain": {
          "hu": "Csak az `IS NULL` / `IS NOT NULL` ad TRUE vagy FALSE eredményt; a `= NULL` mindig UNKNOWN!",
          "en": "Only `IS NULL` / `IS NOT NULL` yields TRUE or FALSE; `= NULL` always evaluates to UNKNOWN.",
          "zh": "只有 `IS NULL` / `IS NOT NULL` 返回真假；`= NULL` 永远返回 UNKNOWN。"
        }
      },
      {
        "line": 4,
        "state": [
          {
            "k": "display_label",
            "v": "'NO_SIGNAL'"
          }
        ],
        "out": [],
        "explain": {
          "hu": "A `COALESCE` csak megjelenítési címkéhez használható — numerikus mérésnél NE cseréld 0-ra!",
          "en": "Use `COALESCE` for display labels — never coerce a missing sensor reading into numeric 0.",
          "zh": "`COALESCE` 适合生成展示标签，切勿把缺失的数值传感器读数强行改为 0。"
        }
      },
      {
        "line": 6,
        "state": [
          {
            "k": "rows",
            "v": "3 (Hill, Park, Lake)"
          }
        ],
        "out": [
          "Hill | -7 | ONLINE | -7°C",
          "Lake | NULL | OFFLINE | NO_SIGNAL"
        ],
        "explain": {
          "hu": "A Lake állomás megmarad jelentésben, de a `temp_c` továbbra is őszintén `NULL`.",
          "en": "Lake stays visible in diagnostics while its `temp_c` honestly remains `NULL`.",
          "zh": "Lake 站点保留在诊断视图中，同时其 `temp_c` 诚实保持 `NULL`。"
        }
      }
    ],
    "quiz": {
      "q": {
        "hu": "Mi az eredménye SQL-ben a `NULL = NULL` kifejezésnek?",
        "en": "What does `NULL = NULL` evaluate to in SQL?",
        "zh": "SQL 中 `NULL = NULL` 的求值结果是什么？"
      },
      "opts": [
        {
          "hu": "TRUE",
          "en": "TRUE",
          "zh": "TRUE"
        },
        {
          "hu": "FALSE",
          "en": "FALSE",
          "zh": "FALSE"
        },
        {
          "hu": "UNKNOWN (NULL)",
          "en": "UNKNOWN (NULL)",
          "zh": "UNKNOWN (NULL)"
        }
      ],
      "ans": 2,
      "exp": {
        "hu": "A NULL ismeretlen értéket jelent; két ismeretlen egyenlősége ismeretlen (UNKNOWN). Használj `IS NOT DISTINCT FROM`-ot vagy `IS NULL`-t.",
        "en": "NULL means unknown, so comparing two unknowns is UNKNOWN. Use `IS NULL` or `IS NOT DISTINCT FROM`.",
        "zh": "NULL 表示未知，两个未知值相等性仍为 UNKNOWN，应使用 `IS NULL` 或 `IS NOT DISTINCT FROM`。"
      }
    }
  },
  {
    "id": "04-order-nulls-last",
    "num": 4,
    "track": "foundations",
    "tier": "free",
    "title": {
      "hu": "ORDER BY, NULLS LAST és Keyset lapozás",
      "en": "ORDER BY, NULLS LAST & Keyset Pagination",
      "zh": "ORDER BY、NULLS LAST 与游标分页"
    },
    "summary": {
      "hu": "Rendezz megbízhatóan NULLS LAST használatával, és kerüld el a lassú OFFSET lapozást.",
      "en": "Sort deterministically with NULLS LAST and replace slow OFFSET pagination with keyset seek.",
      "zh": "用 NULLS LAST 实现确定性排序，并用游标分页取代慢速 OFFSET。"
    },
    "agenticNote": {
      "hu": "PostgreSQL-ben alapértelmezés szerint `DESC` rendezésnél a `NULL` kerül ELŐRE! A `NULLS LAST` nélkül az ágens az offline szenzort jelentené a legmelegebbnek.",
      "en": "In PostgreSQL, `ORDER BY col DESC` puts `NULL` FIRST by default! Without `NULLS LAST`, agents pick offline sensors as winners.",
      "zh": "PostgreSQL 中 `DESC` 默认把 `NULL` 排在最前！不加 `NULLS LAST` 会让智能体误选离线站点为最高温。"
    },
    "code": "SELECT id, station_name, temp_c\nFROM weather_readings\nWHERE (temp_c, id) < (-2, 105)\nORDER BY temp_c DESC NULLS LAST, id DESC\nLIMIT 10;",
    "steps": [
      {
        "line": 2,
        "state": [
          {
            "k": "seek_tuple",
            "v": "(-2, 105)"
          }
        ],
        "out": [],
        "explain": {
          "hu": "A sor-érték összehasonlítás `(temp_c, id) < (-2, 105)` O(log N) ugrást ad az előző oldal végétől.",
          "en": "Row-value comparison `(temp_c, id) < (-2, 105)` jumps in O(log N) from the previous cursor.",
          "zh": "行值元组比较实现 O(log N) 游标定位，避免扫描并丢弃前面数万行。"
        }
      },
      {
        "line": 3,
        "state": [
          {
            "k": "null_order",
            "v": "NULLS LAST"
          },
          {
            "k": "tiebreaker",
            "v": "id DESC"
          }
        ],
        "out": [],
        "explain": {
          "hu": "A `NULLS LAST` a végére teszi a hiányzó adatokat, az `id DESC` pedig determinisztikus döntetlentörő.",
          "en": "`NULLS LAST` pushes missing readings to the bottom and `id DESC` breaks ties deterministically.",
          "zh": "`NULLS LAST` 将缺失值置于末尾，`id DESC` 保证并列顺序稳定。"
        }
      },
      {
        "line": 4,
        "state": [
          {
            "k": "page_size",
            "v": "10"
          }
        ],
        "out": [
          "104 | Hill | -7",
          "103 | Peak | -9"
        ],
        "explain": {
          "hu": "Stabil, ismételhető lapozás élő adatfolyamok és ágens tool-válaszok számára.",
          "en": "Stable, duplicate-free pagination for live feeds and agent tool outputs.",
          "zh": "为实时数据流和智能体工具输出提供稳定不重复的分页。"
        }
      }
    ],
    "quiz": {
      "q": {
        "hu": "Hova teszi alapértelmezésben a PostgreSQL a NULL értékeket `ORDER BY temp_c DESC` esetén?",
        "en": "Where does PostgreSQL place NULL values by default in `ORDER BY temp_c DESC`?",
        "zh": "PostgreSQL 在 `ORDER BY temp_c DESC` 时默认把 NULL 排在哪里？"
      },
      "opts": [
        {
          "hu": "A lista ELEJÉRE (NULLS FIRST)",
          "en": "At the TOP (NULLS FIRST)",
          "zh": "列表最前面 (NULLS FIRST)"
        },
        {
          "hu": "A lista végére",
          "en": "At the bottom",
          "zh": "列表末尾"
        },
        {
          "hu": "Kihagyja őket",
          "en": "Drops them",
          "zh": "自动过滤掉"
        }
      ],
      "ans": 0,
      "exp": {
        "hu": "Postgresben a NULL nagyobb minden nem-NULL értéknél, ezért DESC-nél előre kerül — mindig írd ki: `NULLS LAST`!",
        "en": "PostgreSQL treats NULL as larger than non-null values, so DESC puts NULLs first unless you specify `NULLS LAST`.",
        "zh": "Postgres 视 NULL 大于任何非空值，因此 DESC 会把 NULL 排在最前，务必显式写 `NULLS LAST`。"
      }
    }
  },
  {
    "id": "05-group-by-having",
    "num": 5,
    "track": "foundations",
    "tier": "free",
    "title": {
      "hu": "GROUP BY, aggregátumok és FILTER (WHERE ...)",
      "en": "GROUP BY, Aggregates & FILTER (WHERE ...)",
      "zh": "GROUP BY、聚合函数与 FILTER 子句"
    },
    "summary": {
      "hu": "Összesíts régiókat `COUNT(*)`, `AVG` és PostgreSQL-natív `FILTER` záradékkal.",
      "en": "Aggregate regions using `COUNT(*)`, `AVG`, and PostgreSQL's crisp `FILTER (WHERE ...)` clause.",
      "zh": "用 `COUNT(*)`、`AVG` 与 PostgreSQL 原生 `FILTER (WHERE ...)` 聚合区域指标。"
    },
    "agenticNote": {
      "hu": "A `FILTER (WHERE ...)` tisztábbá és könnyebben ellenőrizhetővé teszi az ágensek által generált KPI-riportokat a beágyazott CASE WHEN-hez képest.",
      "en": "`FILTER (WHERE ...)` produces cleaner, auditable KPI queries than nested CASE WHEN blocks.",
      "zh": "`FILTER (WHERE ...)` 比嵌套 CASE WHEN 更清晰，便于审计智能体生成的指标 SQL。"
    },
    "code": "SELECT\n  region,\n  COUNT(*) AS total_stations,\n  COUNT(*) FILTER (WHERE temp_c IS NOT NULL) AS online_cnt,\n  ROUND(AVG(temp_c), 1) AS avg_temp_c\nFROM weather_readings\nGROUP BY region\nHAVING COUNT(*) FILTER (WHERE temp_c IS NOT NULL) >= 1;",
    "steps": [
      {
        "line": 2,
        "state": [
          {
            "k": "COUNT(*)",
            "v": "includes NULLs"
          }
        ],
        "out": [],
        "explain": {
          "hu": "A `COUNT(*)` minden sort számol, míg az `AVG(temp_c)` automatikusan kihagyja a `NULL` értékeket.",
          "en": "`COUNT(*)` counts every row, whereas `AVG(temp_c)` automatically ignores `NULL` values.",
          "zh": "`COUNT(*)` 统计所有行，而 `AVG(temp_c)` 自动忽略 `NULL`。"
        }
      },
      {
        "line": 3,
        "state": [
          {
            "k": "online_cnt",
            "v": "2 of 3"
          }
        ],
        "out": [],
        "explain": {
          "hu": "A `FILTER (WHERE ...)` feltételesen számolja az aktív szenzorokat ugyanabban a menetben.",
          "en": "`FILTER (WHERE ...)` computes conditional counts in a single table pass.",
          "zh": "`FILTER (WHERE ...)` 在单次扫描中完成条件计数。"
        }
      },
      {
        "line": 7,
        "state": [
          {
            "k": "HAVING",
            "v": "post-aggregation filter"
          }
        ],
        "out": [
          "North | 3 | 2 | -4.5",
          "South | 2 | 2 | 15.0"
        ],
        "explain": {
          "hu": "A `HAVING` már a csoportosított eredményre szűr, kizárva a teljesen offline régiókat.",
          "en": "`HAVING` filters aggregated groups, excluding completely offline regions.",
          "zh": "`HAVING` 过滤分组后的结果，剔除全离线的区域。"
        }
      }
    ],
    "quiz": {
      "q": {
        "hu": "Hogyan kezeli az `AVG(temp_c)` a `NULL` értékeket?",
        "en": "How does `AVG(temp_c)` handle `NULL` values?",
        "zh": "`AVG(temp_c)` 如何处理 `NULL` 值？"
      },
      "opts": [
        {
          "hu": "0-ként beleszámítja az átlagba",
          "en": "Counts them as 0 in the average",
          "zh": "当作 0 计入平均值"
        },
        {
          "hu": "Teljesen figyelmen kívül hagyja őket",
          "en": "Ignores them completely",
          "zh": "完全忽略它们"
        },
        {
          "hu": "Hibát dob",
          "en": "Throws an error",
          "zh": "抛出异常"
        }
      ],
      "ans": 1,
      "exp": {
        "hu": "A SQL aggregátumok (AVG, SUM, MIN, MAX, COUNT(col)) figyelmen kívül hagyják a NULL sorokat.",
        "en": "Standard SQL aggregates (AVG, SUM, MIN, MAX, COUNT(col)) ignore NULLs.",
        "zh": "标准 SQL 聚合函数均忽略 NULL，只有 COUNT(*) 统计全部行。"
      }
    }
  },
  {
    "id": "06-datatypes-postgres",
    "num": 6,
    "track": "foundations",
    "tier": "free",
    "title": {
      "hu": "PostgreSQL adattípusok: NUMERIC, TIMESTAMPTZ, UUID, TEXT",
      "en": "PostgreSQL Types: NUMERIC, TIMESTAMPTZ, UUID & TEXT",
      "zh": "PostgreSQL 类型：NUMERIC、TIMESTAMPTZ、UUID 与 TEXT"
    },
    "summary": {
      "hu": "Válassz pontos adattípusokat: pénzhez NUMERIC, időhöz TIMESTAMPTZ, szöveghez TEXT.",
      "en": "Pick exact types: NUMERIC for money, TIMESTAMPTZ for instants, TEXT over arbitrary VARCHAR(n).",
      "zh": "选择精确类型：金额用 NUMERIC、时间用 TIMESTAMPTZ、文本首选 TEXT。"
    },
    "agenticNote": {
      "hu": "A szigorú sématípusok az adatbázisban megakadályozzák, hogy egy LLM „kb. 19.99$” szöveget mentsen pénzügyi oszlopba.",
      "en": "Strict column types stop an LLM from inserting malformed strings like '~$19.99' into financial tables.",
      "zh": "严格的列类型能阻止大语言模型把格式错误的字符串写入财务表。"
    },
    "code": "CREATE TABLE invoices (\n  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),\n  customer_email TEXT NOT NULL,\n  amount_cents BIGINT NOT NULL CHECK (amount_cents >= 0),\n  tax_rate NUMERIC(5, 4) NOT NULL DEFAULT 0.2700,\n  issued_at TIMESTAMPTZ NOT NULL DEFAULT now()\n);",
    "steps": [
      {
        "line": 1,
        "state": [
          {
            "k": "pk",
            "v": "UUID v4 (gen_random_uuid)"
          }
        ],
        "out": [],
        "explain": {
          "hu": "A `gen_random_uuid()` beépített a PostgreSQL 13+ magba, bővítmény nélkül.",
          "en": "`gen_random_uuid()` is built into PostgreSQL core — no external extension required.",
          "zh": "`gen_random_uuid()` 已内置于 PostgreSQL 核心，无需额外扩展。"
        }
      },
      {
        "line": 4,
        "state": [
          {
            "k": "tax_rate",
            "v": "NUMERIC(5,4)"
          }
        ],
        "out": [],
        "explain": {
          "hu": "A `NUMERIC` pontos decimális aritmetikát ad, kiküszöbölve a `FLOAT` kerekítési hibáit.",
          "en": "`NUMERIC` provides exact decimal arithmetic, avoiding IEEE-754 floating-point drift.",
          "zh": "`NUMERIC` 提供精确十进制运算，避免浮点数舍入误差。"
        }
      },
      {
        "line": 5,
        "state": [
          {
            "k": "issued_at",
            "v": "UTC epoch stored"
          }
        ],
        "out": [
          "CREATE TABLE"
        ],
        "explain": {
          "hu": "A `TIMESTAMPTZ` UTC-ben tárolja az időpontot és automatikusan konvertál a kliens időzónájára.",
          "en": "`TIMESTAMPTZ` stores exact UTC instants and renders in the session timezone.",
          "zh": "`TIMESTAMPTZ` 以 UTC 存储绝对时刻，按会话时区呈现。"
        }
      }
    ],
    "quiz": {
      "q": {
        "hu": "Miért érdemes `TIMESTAMPTZ`-t használni `TIMESTAMP` helyett?",
        "en": "Why prefer `TIMESTAMPTZ` over `TIMESTAMP`?",
        "zh": "为什么首选 `TIMESTAMPTZ` 而不是 `TIMESTAMP`？"
      },
      "opts": [
        {
          "hu": "Egyértelmű UTC pillanatot tárol időzóna-eltolódás nélkül",
          "en": "Stores unambiguous UTC instants across timezones",
          "zh": "跨时区保存无歧义的 UTC 时刻"
        },
        {
          "hu": "Feleannyi bájtot foglal",
          "en": "Uses half the bytes",
          "zh": "占用一半字节"
        },
        {
          "hu": "Csak dátumot tárol",
          "en": "Stores date only",
          "zh": "仅存储日期"
        }
      ],
      "ans": 0,
      "exp": {
        "hu": "Mindkettő 8 bájt, de a `TIMESTAMPTZ` elkerüli a nyári időszámítás és szerver-időzóna csapdákat.",
        "en": "Both take 8 bytes, yet `TIMESTAMPTZ` eliminates DST and server-timezone ambiguity.",
        "zh": "两者同占 8 字节，但 `TIMESTAMPTZ` 消除了夏令时与服务器时区歧义。"
      }
    }
  },
  {
    "id": "07-constraints-integrity",
    "num": 7,
    "track": "foundations",
    "tier": "free",
    "title": {
      "hu": "Megszorítások: PRIMARY KEY, FOREIGN KEY, UNIQUE, CHECK",
      "en": "Constraints: PRIMARY KEY, FOREIGN KEY, UNIQUE & CHECK",
      "zh": "约束完整性：主键、外键、唯一与检查约束"
    },
    "summary": {
      "hu": "Kényszeríts ki üzleti invariánsokat az adatbázis rétegben, hogy hibás adat ne kerülhessen be.",
      "en": "Enforce domain invariants right inside PostgreSQL so invalid states are unrepresentable.",
      "zh": "在数据库层强制执行业务不变量，让非法状态无法落盘。"
    },
    "agenticNote": {
      "hu": "A `CHECK` és `FOREIGN KEY` megszorítások a végső védőhálók minden autonóm író ágens mögött.",
      "en": "`CHECK` and `FOREIGN KEY` constraints are the ultimate safety net behind every autonomous write agent.",
      "zh": "`CHECK` 与外键约束是每个具备写入权限的自主智能体背后的最后一道防线。"
    },
    "code": "CREATE TABLE stations (\n  id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,\n  code TEXT NOT NULL UNIQUE CHECK (code ~ '^[A-Z]{3,6}$'),\n  elevation_m INT NOT NULL CHECK (elevation_m BETWEEN -430 AND 8850)\n);",
    "steps": [
      {
        "line": 1,
        "state": [
          {
            "k": "identity",
            "v": "GENERATED ALWAYS"
          }
        ],
        "out": [],
        "explain": {
          "hu": "A szabványos `GENERATED ALWAYS AS IDENTITY` modern utódja a régi `SERIAL` típusnak.",
          "en": "SQL-standard `GENERATED ALWAYS AS IDENTITY` replaces legacy `SERIAL`.",
          "zh": "标准 `GENERATED ALWAYS AS IDENTITY` 替代了旧式 `SERIAL`。"
        }
      },
      {
        "line": 2,
        "state": [
          {
            "k": "regex_check",
            "v": "^[A-Z]{3,6}$"
          }
        ],
        "out": [],
        "explain": {
          "hu": "A regex `CHECK` azonnal visszautasítja a hibás állomáskódokat már INSERT-kor.",
          "en": "The regex `CHECK` rejects malformed station codes immediately at INSERT time.",
          "zh": "正则 `CHECK` 在插入时即刻拒绝非法站点编码。"
        }
      },
      {
        "line": 3,
        "state": [
          {
            "k": "domain_guard",
            "v": "-430..8850m"
          }
        ],
        "out": [
          "CREATE TABLE"
        ],
        "explain": {
          "hu": "Földrajzi korlát garantálja, hogy sérült szenzortelemetria ne rontsa el a táblát.",
          "en": "Physical bounds prevent corrupted sensor telemetry from polluting your table.",
          "zh": "物理范围边界阻止异常遥测数据污染核心表。"
        }
      }
    ],
    "quiz": {
      "q": {
        "hu": "Mi a modern PostgreSQL ajánlás automatikus egész kulcsokhoz?",
        "en": "What is the modern PostgreSQL recommendation for auto-incrementing integer keys?",
        "zh": "现代 PostgreSQL 推荐使用哪种自增整数主键语法？"
      },
      "opts": [
        {
          "hu": "GENERATED ALWAYS AS IDENTITY",
          "en": "GENERATED ALWAYS AS IDENTITY",
          "zh": "GENERATED ALWAYS AS IDENTITY"
        },
        {
          "hu": "AUTO_INCREMENT",
          "en": "AUTO_INCREMENT",
          "zh": "AUTO_INCREMENT"
        },
        {
          "hu": "MANUAL_SEQ()",
          "en": "MANUAL_SEQ()",
          "zh": "MANUAL_SEQ()"
        }
      ],
      "ans": 0,
      "exp": {
        "hu": "A `GENERATED ALWAYS AS IDENTITY` SQL-szabványos és megakadályozza a véletlen kézi ID felülírást.",
        "en": "`GENERATED ALWAYS AS IDENTITY` is SQL-standard and prevents accidental manual ID overrides.",
        "zh": "`GENERATED ALWAYS AS IDENTITY` 符合 SQL 标准且能防止误覆盖主键。"
      }
    }
  },
  {
    "id": "08-insert-upsert-returning",
    "num": 8,
    "track": "foundations",
    "tier": "free",
    "title": {
      "hu": "INSERT, ON CONFLICT (UPSERT) és RETURNING",
      "en": "INSERT, ON CONFLICT (UPSERT) & RETURNING",
      "zh": "INSERT、ON CONFLICT 幂等写入与 RETURNING"
    },
    "summary": {
      "hu": "Írj idempotens beszúrásokat `ON CONFLICT DO UPDATE` és `RETURNING` segítségével.",
      "en": "Write idempotent upserts with `ON CONFLICT DO UPDATE` and return modified rows in one round-trip.",
      "zh": "利用 `ON CONFLICT DO UPDATE` 与 `RETURNING` 单次往返完成幂等写入。"
    },
    "agenticNote": {
      "hu": "Az idempotens UPSERT kulcsfontosságú AI ágens-újrapróbálkozásoknál: hálózati hiba után sem duplikálódnak a rekordok.",
      "en": "Idempotent UPSERT makes agent tool retries completely safe — re-running after a timeout never creates duplicates.",
      "zh": "幂等 UPSERT 让智能体超时重试绝对安全，不会产生重复记录。"
    },
    "code": "INSERT INTO station_latest (station_code, temp_c, updated_at)\nVALUES ('HILL', -7, now())\nON CONFLICT (station_code)\nDO UPDATE SET\n  temp_c = EXCLUDED.temp_c,\n  updated_at = EXCLUDED.updated_at\nRETURNING station_code, temp_c;",
    "steps": [
      {
        "line": 2,
        "state": [
          {
            "k": "conflict_target",
            "v": "station_code"
          }
        ],
        "out": [],
        "explain": {
          "hu": "Az `ON CONFLICT (station_code)` atomi módon ellenőrzi az egyedi indexet versenyhelyzet nélkül.",
          "en": "`ON CONFLICT (station_code)` atomically checks the unique index without race conditions.",
          "zh": "`ON CONFLICT` 原子校验唯一索引，避免并发竞态。"
        }
      },
      {
        "line": 4,
        "state": [
          {
            "k": "EXCLUDED.temp_c",
            "v": "-7"
          }
        ],
        "out": [],
        "explain": {
          "hu": "Az `EXCLUDED` virtuális sor a beilleszteni kívánt új értékeket tárolja.",
          "en": "The special `EXCLUDED` row holds the proposed values from the INSERT clause.",
          "zh": "`EXCLUDED` 虚拟行引用本次尝试插入的新值。"
        }
      },
      {
        "line": 6,
        "state": [
          {
            "k": "round_trips",
            "v": "1"
          }
        ],
        "out": [
          "HILL | -7"
        ],
        "explain": {
          "hu": "A `RETURNING` egyetlen adatbázis-körben visszaadja a végleges sort az alkalmazásnak.",
          "en": "`RETURNING` sends the final committed row back in the exact same round-trip.",
          "zh": "`RETURNING` 在同一次往返中直接返回最终落盘的行。"
        }
      }
    ],
    "quiz": {
      "q": {
        "hu": "Mit jelöl az `EXCLUDED` kulcsszó egy `ON CONFLICT DO UPDATE` lekérdezésben?",
        "en": "What does `EXCLUDED` represent inside `ON CONFLICT DO UPDATE`?",
        "zh": "`ON CONFLICT DO UPDATE` 中的 `EXCLUDED` 代表什么？"
      },
      "opts": [
        {
          "hu": "A meglévő régi sort",
          "en": "The existing stored row",
          "zh": "表中原有的旧行"
        },
        {
          "hu": "A beszúrni próbált új sort",
          "en": "The proposed row that caused the conflict",
          "zh": "引发冲突的待插入新行"
        },
        {
          "hu": "A törölt sorokat",
          "en": "Deleted rows",
          "zh": "已删除的行"
        }
      ],
      "ans": 1,
      "exp": {
        "hu": "Az `EXCLUDED` a beszúrásra javasolt sor értékeit tartalmazza, míg a táblanév a már létező sort.",
        "en": "`EXCLUDED` holds the incoming row's columns, while the table name refers to the existing row.",
        "zh": "`EXCLUDED` 保存尝试插入的新列值，表名本身指向已存在的旧行。"
      }
    }
  },
  {
    "id": "09-update-delete-merge",
    "num": 9,
    "track": "foundations",
    "tier": "free",
    "title": {
      "hu": "UPDATE, DELETE és PostgreSQL 17 MERGE RETURNING",
      "en": "UPDATE, DELETE & PostgreSQL 17 MERGE RETURNING",
      "zh": "UPDATE、DELETE 与 PostgreSQL 17 MERGE RETURNING"
    },
    "summary": {
      "hu": "Szinkronizálj táblákat biztonságosan a PostgreSQL 17 továbbfejlesztett `MERGE ... RETURNING` parancsával.",
      "en": "Synchronize target tables cleanly using PostgreSQL 17's `MERGE ... RETURNING` with `merge_action()`.",
      "zh": "使用 PostgreSQL 17 增强的 `MERGE ... RETURNING` 与 `merge_action()` 安全同步目标表。"
    },
    "agenticNote": {
      "hu": "Az auditálható ágensek a `merge_action()` segítségével naplózzák pontosan, hány sor lett INSERT, UPDATE vagy DELETE.",
      "en": "Auditable agents log `merge_action()` to record exact INSERT/UPDATE/DELETE deltas per run.",
      "zh": "可审计智能体借助 `merge_action()` 精确记录每次同步的新增、更新与删除明细。"
    },
    "code": "MERGE INTO station_latest AS dst\nUSING incoming_batch AS src\nON dst.station_code = src.station_code\nWHEN MATCHED AND src.decommissioned THEN DELETE\nWHEN MATCHED THEN UPDATE SET temp_c = src.temp_c\nWHEN NOT MATCHED THEN INSERT (station_code, temp_c) VALUES (src.station_code, src.temp_c)\nRETURNING merge_action(), dst.station_code;",
    "steps": [
      {
        "line": 2,
        "state": [
          {
            "k": "join_key",
            "v": "station_code"
          }
        ],
        "out": [],
        "explain": {
          "hu": "A `MERGE` összepárosítja a bejövő köteget a cél táblával egyetlen atomi utasításban.",
          "en": "`MERGE` matches the incoming batch against the target table in a single atomic statement.",
          "zh": "`MERGE` 在单条原子语句中将批次源数据与目标表对齐。"
        }
      },
      {
        "line": 3,
        "state": [
          {
            "k": "branch",
            "v": "MATCHED -> DELETE / UPDATE"
          }
        ],
        "out": [],
        "explain": {
          "hu": "Az első illeszkedő `WHEN` ág fut le: leszerelt állomás törlődik, élő frissül.",
          "en": "The first matching `WHEN` branch executes: decommissioned stations are deleted, active ones updated.",
          "zh": "首个命中的 `WHEN` 分支生效：退役站点删除，活跃站点更新。"
        }
      },
      {
        "line": 6,
        "state": [
          {
            "k": "pg17_feature",
            "v": "MERGE RETURNING"
          }
        ],
        "out": [
          "UPDATE | HILL",
          "INSERT | PEAK",
          "DELETE | OLD1"
        ],
        "explain": {
          "hu": "A PostgreSQL 17 újdonsága a `RETURNING merge_action()` támogatás közvetlenül a MERGE végén.",
          "en": "PostgreSQL 17 adds `RETURNING` and `merge_action()` directly on MERGE statements.",
          "zh": "PostgreSQL 17 新增 `MERGE` 直接支持 `RETURNING merge_action()`。"
        }
      }
    ],
    "quiz": {
      "q": {
        "hu": "Melyik PostgreSQL 17 funkció mutatja meg soronként, hogy a MERGE beszúrt, frissített vagy törölt?",
        "en": "Which PostgreSQL 17 function reports whether MERGE inserted, updated, or deleted each row?",
        "zh": "哪个 PostgreSQL 17 函数能逐行报告 MERGE 执行了插入、更新还是删除？"
      },
      "opts": [
        {
          "hu": "merge_action()",
          "en": "merge_action()",
          "zh": "merge_action()"
        },
        {
          "hu": "row_diff()",
          "en": "row_diff()",
          "zh": "row_diff()"
        },
        {
          "hu": "upsert_type()",
          "en": "upsert_type()",
          "zh": "upsert_type()"
        }
      ],
      "ans": 0,
      "exp": {
        "hu": "A `RETURNING merge_action()` 'INSERT', 'UPDATE' vagy 'DELETE' szöveget ad vissza minden érintett sorhoz.",
        "en": "`RETURNING merge_action()` returns 'INSERT', 'UPDATE', or 'DELETE' for each affected row.",
        "zh": "`RETURNING merge_action()` 对每一受影响行返回 'INSERT'、'UPDATE' 或 'DELETE'。"
      }
    }
  },
  {
    "id": "10-distinct-on-sets",
    "num": 10,
    "track": "foundations",
    "tier": "free",
    "title": {
      "hu": "DISTINCT ON és halmazműveletek (UNION ALL, EXCEPT)",
      "en": "DISTINCT ON & Set Operations (UNION ALL, EXCEPT)",
      "zh": "DISTINCT ON 与集合运算（UNION ALL / EXCEPT）"
    },
    "summary": {
      "hu": "Válaszd ki minden állomás legfrissebb mérését a PostgreSQL-specifikus `DISTINCT ON` trükkel.",
      "en": "Grab the latest reading per station cleanly using PostgreSQL's `DISTINCT ON` idiom.",
      "zh": "用 PostgreSQL 独有的 `DISTINCT ON` 优雅提取每个站点的最新读数。"
    },
    "agenticNote": {
      "hu": "Ágens-memória és telemetria táblákon a `DISTINCT ON (entity_id) ... ORDER BY entity_id, created_at DESC` gyorsabb, mint a korrelált allekérdezés.",
      "en": "On agent memory and telemetry logs, `DISTINCT ON` beats correlated subqueries in clarity and speed.",
      "zh": "在智能体记忆与遥测日志中，`DISTINCT ON` 比相关子查询更简洁高效。"
    },
    "code": "SELECT DISTINCT ON (station_code)\n  station_code,\n  temp_c,\n  recorded_at\nFROM weather_readings\nORDER BY station_code, recorded_at DESC;",
    "steps": [
      {
        "line": 0,
        "state": [
          {
            "k": "distinct_key",
            "v": "station_code"
          }
        ],
        "out": [],
        "explain": {
          "hu": "A `DISTINCT ON (station_code)` minden egyedi `station_code` csoportból az ELSŐ sort tartja meg.",
          "en": "`DISTINCT ON (station_code)` keeps the first row for each distinct `station_code`.",
          "zh": "`DISTINCT ON` 为每个唯一 `station_code` 仅保留排序后的第一行。"
        }
      },
      {
        "line": 5,
        "state": [
          {
            "k": "sort_rule",
            "v": "station_code, recorded_at DESC"
          }
        ],
        "out": [
          "HILL | -7 | 2026-01-15 08:00Z",
          "LAKE | NULL | 2026-01-15 08:00Z"
        ],
        "explain": {
          "hu": "Az `ORDER BY` elejének meg kell egyeznie a `DISTINCT ON` oszlopaival; a `recorded_at DESC` dönti el, melyik a legfrissebb.",
          "en": "The leading `ORDER BY` expressions must match `DISTINCT ON`, while `recorded_at DESC` picks the newest row.",
          "zh": "`ORDER BY` 前缀必须匹配 `DISTINCT ON` 列，`recorded_at DESC` 决定保留最新记录。"
        }
      }
    ],
    "quiz": {
      "q": {
        "hu": "Mi a kötelező szabály a `DISTINCT ON (a)` és az `ORDER BY` között?",
        "en": "What is required between `DISTINCT ON (a)` and `ORDER BY`?",
        "zh": "`DISTINCT ON (a)` 与 `ORDER BY` 之间有何强制规则？"
      },
      "opts": [
        {
          "hu": "Az ORDER BY-nak `a`-val kell kezdődnie",
          "en": "ORDER BY must start with `a`",
          "zh": "ORDER BY 必须以 `a` 开头"
        },
        {
          "hu": "Nem használható ORDER BY",
          "en": "ORDER BY is forbidden",
          "zh": "禁止使用 ORDER BY"
        },
        {
          "hu": "Csak szám oszlop lehet",
          "en": "Only numeric columns allowed",
          "zh": "只允许数字列"
        }
      ],
      "ans": 0,
      "exp": {
        "hu": "A `DISTINCT ON` kifejezéseinek az `ORDER BY` bal oldali előtagjának kell lenniük.",
        "en": "The `DISTINCT ON` expressions must match the leftmost `ORDER BY` expressions.",
        "zh": "`DISTINCT ON` 的列必须是 `ORDER BY` 最左侧前缀。"
      }
    }
  },
  {
    "id": "11-inner-left-joins",
    "num": 11,
    "track": "joins_ctes",
    "tier": "free",
    "title": {
      "hu": "INNER JOIN, LEFT JOIN és a NULL csapda a WHERE-ben",
      "en": "INNER JOIN, LEFT JOIN & the WHERE NULL Trap",
      "zh": "INNER JOIN、LEFT JOIN 与 WHERE 空值陷阱"
    },
    "summary": {
      "hu": "Kapcsolj össze táblákat úgy, hogy a `LEFT JOIN` ne váljon véletlenül `INNER JOIN`-ná.",
      "en": "Join tables cleanly without accidentally turning a `LEFT JOIN` into an `INNER JOIN`.",
      "zh": "正确连接多表，避免在 WHERE 中误将 `LEFT JOIN` 退化为 `INNER JOIN`。"
    },
    "agenticNote": {
      "hu": "Ha egy ágens a jobb oldali táblára tesz szűrőt a `WHERE` ágban, elveszíti a mérés nélküli állomásokat — tedd az `ON` ágba!",
      "en": "Filtering the right table inside `WHERE` drops unmatched left rows — move right-table filters into `ON`!",
      "zh": "在 `WHERE` 中过滤右表会丢弃未匹配的左表行，应把条件放入 `ON`！"
    },
    "code": "SELECT s.code, s.name, r.temp_c\nFROM stations AS s\nLEFT JOIN weather_readings AS r\n  ON r.station_id = s.id\n AND r.recorded_at >= now() - INTERVAL '1 hour'\nORDER BY s.code;",
    "steps": [
      {
        "line": 2,
        "state": [
          {
            "k": "join",
            "v": "LEFT JOIN"
          }
        ],
        "out": [],
        "explain": {
          "hu": "A `LEFT JOIN` minden regisztrált állomást megtart, akkor is, ha az elmúlt órában nem küldött adatot.",
          "en": "`LEFT JOIN` preserves every registered station even if it sent no reading in the last hour.",
          "zh": "`LEFT JOIN` 保留所有已注册站点，即使近一小时无读数。"
        }
      },
      {
        "line": 4,
        "state": [
          {
            "k": "filter_place",
            "v": "ON clause"
          }
        ],
        "out": [
          "HILL | Hilltop | -7",
          "LAKE | Lakeside | NULL"
        ],
        "explain": {
          "hu": "Mivel az időszűrő az `ON` ágban van, a csendes `LAKE` állomás `temp_c = NULL` értékkel megjelenik.",
          "en": "Because the time predicate sits in `ON`, silent `LAKE` still appears with `temp_c = NULL`.",
          "zh": "时间过滤放在 `ON` 中，静默的 `LAKE` 站点依然以 `temp_c = NULL` 呈现。"
        }
      }
    ],
    "quiz": {
      "q": {
        "hu": "Mi történik, ha `r.recorded_at >= now() - INTERVAL '1 hour'` feltételt a `WHERE`-be mozgatod?",
        "en": "What happens if you move `r.recorded_at >= now() - INTERVAL '1 hour'` into `WHERE`?",
        "zh": "若把 `r.recorded_at >= ...` 移到 `WHERE` 会发生什么？"
      },
      "opts": [
        {
          "hu": "A mérés nélküli állomások kiesnek (INNER JOIN hatás)",
          "en": "Stations without readings are dropped (acts like INNER JOIN)",
          "zh": "无读数站点被过滤（退化为 INNER JOIN）"
        },
        {
          "hu": "Gyorsabb lesz és megtartja a NULL sorokat",
          "en": "Faster and keeps NULL rows",
          "zh": "更快且保留 NULL 行"
        },
        {
          "hu": "Szintaktikai hibát dob",
          "en": "Syntax error",
          "zh": "语法错误"
        }
      ],
      "ans": 0,
      "exp": {
        "hu": "A NULL >= dátum UNKNOWN értéket ad, ezért a WHERE kiszűri az összes párosítatlan bal oldali sort.",
        "en": "`NULL >= timestamp` is UNKNOWN, so `WHERE` eliminates all unmatched left rows.",
        "zh": "`NULL >= 时间` 为 UNKNOWN，因此 WHERE 会丢弃全部未匹配行。"
      }
    }
  },
  {
    "id": "12-lateral-joins",
    "num": 12,
    "track": "joins_ctes",
    "tier": "free",
    "title": {
      "hu": "CROSS JOIN LATERAL: Top-N csoportonként",
      "en": "CROSS JOIN LATERAL: Top-N Per Group",
      "zh": "CROSS JOIN LATERAL：分组 Top-N 查询"
    },
    "summary": {
      "hu": "Kérd le minden állomás utolsó 3 mérését index-támogatott `LATERAL` összekapcsolással.",
      "en": "Fetch the latest 3 readings per station using an index-backed `LEFT JOIN LATERAL`.",
      "zh": "使用索引加速的 `LEFT JOIN LATERAL` 提取每个站点的最近 3 条读数。"
    },
    "agenticNote": {
      "hu": "RAG rendszerekben a `LATERAL` tökéletes ahhoz, hogy témakörönként a legjobb K releváns dokumentum-részletet húzd be.",
      "en": "In RAG pipelines, `LATERAL` retrieves the top-K vector chunks per topic cleanly in one query.",
      "zh": "在 RAG 流水线中，`LATERAL` 可在单条 SQL 内按主题取回 Top-K 向量片段。"
    },
    "code": "SELECT s.code, latest.temp_c, latest.recorded_at\nFROM stations s\nLEFT JOIN LATERAL (\n  SELECT r.temp_c, r.recorded_at\n  FROM weather_readings r\n  WHERE r.station_id = s.id\n  ORDER BY r.recorded_at DESC\n  LIMIT 3\n) AS latest ON TRUE;",
    "steps": [
      {
        "line": 2,
        "state": [
          {
            "k": "outer_row",
            "v": "s.id = 1 (HILL)"
          }
        ],
        "out": [],
        "explain": {
          "hu": "A `LATERAL` engedélyezi, hogy a belső lekérdezés hivatkozzon a külső `s.id` oszlopra.",
          "en": "`LATERAL` allows the subquery to reference columns from the preceding `stations` table.",
          "zh": "`LATERAL` 允许子查询直接引用左侧表 `s.id`。"
        }
      },
      {
        "line": 7,
        "state": [
          {
            "k": "top_n",
            "v": "3 per station"
          }
        ],
        "out": [
          "HILL | -7 | 08:00",
          "HILL | -6 | 07:00",
          "LAKE | NULL | NULL"
        ],
        "explain": {
          "hu": "A `(station_id, recorded_at DESC)` index segítségével minden állomáshoz villámgyorsan megvan a Top 3.",
          "en": "With a `(station_id, recorded_at DESC)` index, PostgreSQL grabs top-3 per station via fast index seeks.",
          "zh": "配合 `(station_id, recorded_at DESC)` 复合索引，极速完成每组 Top-3。"
        }
      }
    ],
    "quiz": {
      "q": {
        "hu": "Mit tesz lehetővé a `LATERAL` kulcsszó egy JOIN allekérdezésben?",
        "en": "What does `LATERAL` enable on a joined subquery?",
        "zh": "`LATERAL` 让 JOIN 子查询具备什么能力？"
      },
      "opts": [
        {
          "hu": "Hivatkozhat a tőle balra álló táblák oszlopaira",
          "en": "Referencing columns from preceding FROM items",
          "zh": "引用其左侧 FROM 项的列"
        },
        {
          "hu": "Párhuzamos írást két adatbázisba",
          "en": "Writing to two databases at once",
          "zh": "同时写入两个数据库"
        },
        {
          "hu": "Automatikus JSON parszolást",
          "en": "Automatic JSON parsing",
          "zh": "自动 JSON 解析"
        }
      ],
      "ans": 0,
      "exp": {
        "hu": "A `LATERAL` olyan, mint egy korrelált for-each ciklus a SQL motoron belül.",
        "en": "`LATERAL` acts like a correlated per-row subquery inside the FROM clause.",
        "zh": "`LATERAL` 相当于 FROM 子句中的关联逐行子查询。"
      }
    }
  },
  {
    "id": "13-ctes-with",
    "num": 13,
    "track": "joins_ctes",
    "tier": "free",
    "title": {
      "hu": "CTE-k (WITH) és MATERIALIZED vezérlés",
      "en": "CTEs (WITH) & MATERIALIZED Optimization Control",
      "zh": "CTE 公用表表达式与 MATERIALIZED 控制"
    },
    "summary": {
      "hu": "Bonts bonyolult analitikai csővezetékeket olvasható, tesztelhető CTE lépésekre.",
      "en": "Break complex analytics pipelines into readable, modular CTE stages with materialization control.",
      "zh": "用模块化 CTE 拆分复杂分析管道，并掌控物化优化。"
    },
    "agenticNote": {
      "hu": "A CTE-k tiszta, lépésenkénti gondolatmenetet adnak az LLM-eknek — sokkal ritkábban hibáznak CTE-vel, mint 4-szintű allekérdezésekkel.",
      "en": "CTEs give LLMs linear step-by-step SQL structure, slashing syntax and scoping errors vs nested subqueries.",
      "zh": "CTE 为大模型提供线性步骤结构，比深层嵌套子查询大幅降低错误率。"
    },
    "code": "WITH active_readings AS (\n  SELECT station_id, temp_c\n  FROM weather_readings\n  WHERE temp_c IS NOT NULL\n),\nstation_stats AS (\n  SELECT station_id, MAX(temp_c) AS max_c, MIN(temp_c) AS min_c\n  FROM active_readings\n  GROUP BY station_id\n)\nSELECT s.code, st.max_c, st.min_c\nFROM station_stats st\nJOIN stations s ON s.id = st.station_id;",
    "steps": [
      {
        "line": 0,
        "state": [
          {
            "k": "cte_1",
            "v": "active_readings (non-NULL)"
          }
        ],
        "out": [],
        "explain": {
          "hu": "Az első CTE kiszűri az offline (`NULL`) méréseket, tiszta bemenetet adva a következő lépésnek.",
          "en": "The first CTE isolates valid non-NULL readings as a clean input for downstream stages.",
          "zh": "第一个 CTE 过滤掉离线 `NULL` 读数，为下游提供干净输入。"
        }
      },
      {
        "line": 5,
        "state": [
          {
            "k": "cte_2",
            "v": "station_stats"
          }
        ],
        "out": [],
        "explain": {
          "hu": "A PostgreSQL 12+ automatikusan inline-olja a nem-rekurzív, egyszer hivatkozott CTE-ket (kivéve ha `AS MATERIALIZED`-t írsz).",
          "en": "PostgreSQL 12+ inlines non-recursive single-use CTEs automatically unless you request `AS MATERIALIZED`.",
          "zh": "PostgreSQL 12+ 会自动内联单次引用的非递归 CTE，除非显式指定 `AS MATERIALIZED`。"
        }
      },
      {
        "line": 10,
        "state": [
          {
            "k": "result",
            "v": "clean station range"
          }
        ],
        "out": [
          "HILL | -5 | -11",
          "PARK | 2 | -4"
        ],
        "explain": {
          "hu": "A végső SELECT összekapcsolja az aggregált eredményt az állomásnevekkel.",
          "en": "The final SELECT joins aggregated metrics back to human-readable station codes.",
          "zh": "最终 SELECT 将聚合统计与站点名称关联输出。"
        }
      }
    ],
    "quiz": {
      "q": {
        "hu": "Hogyan optimalizálja a PostgreSQL 17 az egyszer használt nem-rekurzív CTE-ket alapértelmezésben?",
        "en": "How does PostgreSQL 17 optimize a single-reference non-recursive CTE by default?",
        "zh": "PostgreSQL 17 默认如何优化单次引用的非递归 CTE？"
      },
      "opts": [
        {
          "hu": "Beágyazza (inline) a fő lekérdezésbe a predikátum-letoláshoz",
          "en": "Inlines it so predicates can be pushed down",
          "zh": "自动内联以便进行谓词下推"
        },
        {
          "hu": "Mindig ideiglenes táblába írja lemezre",
          "en": "Always writes a temp table to disk",
          "zh": "总是落盘写临时表"
        },
        {
          "hu": "Tiltja az indexek használatát",
          "en": "Disables all indexes",
          "zh": "禁用所有索引"
        }
      ],
      "ans": 0,
      "exp": {
        "hu": "Az inline-olás engedi, hogy a tervező a külső WHERE szűrőket letolja az indexekig.",
        "en": "Inlining allows the planner to push outer WHERE predicates straight down to indexes.",
        "zh": "内联让优化器能把外层 WHERE 条件下推到索引扫描。"
      }
    }
  },
  {
    "id": "14-recursive-ctes",
    "num": 14,
    "track": "joins_ctes",
    "tier": "free",
    "title": {
      "hu": "Rekurzív CTE-k (WITH RECURSIVE) gráfokhoz és fákhoz",
      "en": "Recursive CTEs for Trees, Org Charts & Graphs",
      "zh": "递归 CTE：遍历树结构与有向图"
    },
    "summary": {
      "hu": "Járj be tetszőleges mélységű hierarchiákat és védekezz körök ellen `CYCLE` záradékkal.",
      "en": "Traverse arbitrary-depth hierarchies and guard against infinite loops using the `CYCLE` clause.",
      "zh": "遍历任意深度层级，并用 `CYCLE` 子句防止图环路死循环。"
    },
    "agenticNote": {
      "hu": "Többágenses feladatfák (sub-task DAG-ok) és függőségi gráfok egyetlen SQL lekérdezéssel feloldhatók.",
      "en": "Multi-agent task trees and dependency graphs resolve cleanly in a single recursive query.",
      "zh": "多智能体子任务树与依赖图可通过单条递归 SQL 完整解析。"
    },
    "code": "WITH RECURSIVE task_tree AS (\n  SELECT id, parent_id, title, 0 AS depth\n  FROM agent_tasks WHERE parent_id IS NULL\n  UNION ALL\n  SELECT c.id, c.parent_id, c.title, p.depth + 1\n  FROM agent_tasks c\n  JOIN task_tree p ON c.parent_id = p.id\n  WHERE p.depth < 10\n) CYCLE id SET is_cycle USING path\nSELECT id, depth, title FROM task_tree WHERE NOT is_cycle;",
    "steps": [
      {
        "line": 1,
        "state": [
          {
            "k": "anchor",
            "v": "depth = 0 (root)"
          }
        ],
        "out": [],
        "explain": {
          "hu": "Az alap (anchor) tag megtalálja a gyökér feladatot (`parent_id IS NULL`).",
          "en": "The anchor member selects root tasks where `parent_id IS NULL`.",
          "zh": "锚点成员选出 `parent_id IS NULL` 的根任务。"
        }
      },
      {
        "line": 4,
        "state": [
          {
            "k": "recursion",
            "v": "depth = 1, 2..."
          }
        ],
        "out": [],
        "explain": {
          "hu": "A rekurzív ág `UNION ALL`-lal bővíti a fát minden szinten, `depth < 10` korláttal.",
          "en": "The recursive term expands child tasks level by level with a safety depth cap.",
          "zh": "递归成员通过 `UNION ALL` 逐层展开子任务并限制最大深度。"
        }
      },
      {
        "line": 8,
        "state": [
          {
            "k": "cycle_guard",
            "v": "CYCLE id SET is_cycle"
          }
        ],
        "out": [
          "1 | 0 | Audit Repo",
          "2 | 1 | Check SQL",
          "3 | 2 | Run pg_prove"
        ],
        "explain": {
          "hu": "A PostgreSQL 14+ szabványos `CYCLE` záradéka garantáltan megállítja a végtelen ciklusokat körös gráfokban.",
          "en": "PostgreSQL's SQL-standard `CYCLE` clause safely stops infinite loops in cyclic graphs.",
          "zh": "标准 `CYCLE` 子句自动检测环路，杜绝无限递归。"
        }
      }
    ],
    "quiz": {
      "q": {
        "hu": "Melyik záradék véd a körök okozta végtelen ciklustól rekurzív CTE-ben?",
        "en": "Which PostgreSQL clause guards recursive CTEs against infinite cycles?",
        "zh": "哪个子句可保护递归 CTE 免受环路死循环？"
      },
      "opts": [
        {
          "hu": "CYCLE col SET is_cycle USING path",
          "en": "CYCLE col SET is_cycle USING path",
          "zh": "CYCLE col SET is_cycle USING path"
        },
        {
          "hu": "NO LOOP",
          "en": "NO LOOP",
          "zh": "NO LOOP"
        },
        {
          "hu": "BREAK ON DUP",
          "en": "BREAK ON DUP",
          "zh": "BREAK ON DUP"
        }
      ],
      "ans": 0,
      "exp": {
        "hu": "A `CYCLE` záradék automatikusan követi a meglátogatott csomópontok útját és jelzi a kört.",
        "en": "`CYCLE` tracks visited node paths automatically and flags cycles before looping.",
        "zh": "`CYCLE` 自动追踪已访问路径并在发现环路时停止展开。"
      }
    }
  },
  {
    "id": "15-window-ranking",
    "num": 15,
    "track": "joins_ctes",
    "tier": "free",
    "title": {
      "hu": "Ablakfüggvények: ROW_NUMBER, RANK és DENSE_RANK",
      "en": "Window Functions: ROW_NUMBER, RANK & DENSE_RANK",
      "zh": "窗口函数：ROW_NUMBER、RANK 与 DENSE_RANK"
    },
    "summary": {
      "hu": "Rangsorolj sorokat csoportokon belül anélkül, hogy összevonnád őket GROUP BY-jal.",
      "en": "Rank rows within partitions while preserving every individual row.",
      "zh": "在不折叠明细行的前提下，于分组内执行精准排名。"
    },
    "agenticNote": {
      "hu": "Döntetlen (tie) esetén a `DENSE_RANK()` minden holtversenyes győztest megtart — pontosan erre van szükség a Weather Capstone-nál!",
      "en": "During temperature ties, `DENSE_RANK() = 1` keeps every tied warmest station — essential for accurate alerts!",
      "zh": "温度并列时 `DENSE_RANK() = 1` 能完整保留所有并列最高温站点。"
    },
    "code": "SELECT\n  region,\n  station_name,\n  temp_c,\n  DENSE_RANK() OVER (PARTITION BY region ORDER BY temp_c DESC NULLS LAST) AS rnk\nFROM weather_readings\nWHERE temp_c IS NOT NULL;",
    "steps": [
      {
        "line": 4,
        "state": [
          {
            "k": "partition",
            "v": "region"
          },
          {
            "k": "order",
            "v": "temp_c DESC NULLS LAST"
          }
        ],
        "out": [],
        "explain": {
          "hu": "A `PARTITION BY region` független ranglistát indít minden régióban.",
          "en": "`PARTITION BY region` resets the ranking independently for each region.",
          "zh": "`PARTITION BY region` 为每个区域独立重置排名。"
        }
      },
      {
        "line": 5,
        "state": [
          {
            "k": "ties",
            "v": "Hill=18, Park=18 -> both rnk 1"
          }
        ],
        "out": [
          "North | Hill | 18 | 1",
          "North | Park | 18 | 1",
          "North | Lake | 12 | 2"
        ],
        "explain": {
          "hu": "A `DENSE_RANK()` holtversenynél 1, 1, 2-t ad (nincs lyuk), míg a `ROW_NUMBER()` önkényesen 1, 2, 3-ra bontaná.",
          "en": "`DENSE_RANK()` produces 1, 1, 2 with no gaps, whereas `ROW_NUMBER()` would arbitrarily drop a tie.",
          "zh": "`DENSE_RANK()` 输出 1、1、2 无断层，而 `ROW_NUMBER()` 会强行拆分并列。"
        }
      }
    ],
    "quiz": {
      "q": {
        "hu": "Két állomás egyaránt 18°C, a harmadik 12°C. Mit ad a `DENSE_RANK()`?",
        "en": "Two stations tie at 18°C and a third is 12°C. What does `DENSE_RANK()` return?",
        "zh": "两个站点并列 18°C，第三个为 12°C，`DENSE_RANK()` 返回什么？"
      },
      "opts": [
        {
          "hu": "1, 1, 2",
          "en": "1, 1, 2",
          "zh": "1, 1, 2"
        },
        {
          "hu": "1, 1, 3",
          "en": "1, 1, 3",
          "zh": "1, 1, 3"
        },
        {
          "hu": "1, 2, 3",
          "en": "1, 2, 3",
          "zh": "1, 2, 3"
        }
      ],
      "ans": 0,
      "exp": {
        "hu": "`DENSE_RANK` nem hagy ki számot holtverseny után (1, 1, 2), míg `RANK` 1, 1, 3-at ad.",
        "en": "`DENSE_RANK` leaves no gaps after ties (1, 1, 2), while `RANK` skips to 3.",
        "zh": "`DENSE_RANK` 并列后不跳号 (1, 1, 2)，而 `RANK` 会跳至 3。"
      }
    }
  },
  {
    "id": "16-window-lag-moving",
    "num": 16,
    "track": "joins_ctes",
    "tier": "free",
    "title": {
      "hu": "LAG, LEAD és mozgó átlagok (ROWS BETWEEN)",
      "en": "LAG, LEAD & Moving Averages (Window Frames)",
      "zh": "LAG、LEAD 与滑动窗口均值"
    },
    "summary": {
      "hu": "Számíts hőmérséklet-ugrásokat és 3-pontos mozgó átlagot idősoros adatokon.",
      "en": "Compute temperature deltas and 3-reading rolling averages on time-series streams.",
      "zh": "在时间序列数据上计算温差突变与 3 点滑动平均。"
    },
    "agenticNote": {
      "hu": "Anomália-detektáló ágensek `LAG()` különbséggel észlelik a hirtelen szenzorhibát vagy fagyfrontot.",
      "en": "Anomaly-detection agents use `LAG()` deltas to spot sudden sensor faults or cold fronts instantly.",
      "zh": "异常检测智能体利用 `LAG()` 差值即时捕获传感器跳变或寒潮突袭。"
    },
    "code": "SELECT\n  recorded_at,\n  temp_c,\n  temp_c - LAG(temp_c) OVER w AS delta_c,\n  ROUND(AVG(temp_c) OVER (w ROWS BETWEEN 2 PRECEDING AND CURRENT ROW), 1) AS ma3\nFROM weather_readings\nWHERE station_code = 'HILL' AND temp_c IS NOT NULL\nWINDOW w AS (ORDER BY recorded_at);",
    "steps": [
      {
        "line": 7,
        "state": [
          {
            "k": "WINDOW w",
            "v": "ORDER BY recorded_at"
          }
        ],
        "out": [],
        "explain": {
          "hu": "A nevesített `WINDOW w` záradék megelőzi a duplikált `OVER (...)` kifejezéseket.",
          "en": "A named `WINDOW w` clause keeps multiple window functions DRY and readable.",
          "zh": "命名 `WINDOW w` 子句复用窗口定义，避免代码重复。"
        }
      },
      {
        "line": 3,
        "state": [
          {
            "k": "delta_c",
            "v": "-7 - (-4) = -3"
          }
        ],
        "out": [],
        "explain": {
          "hu": "A `LAG(temp_c)` az előző időpont mérését olvassa ki self-join nélkül.",
          "en": "`LAG(temp_c)` reads the previous timestamp's value with zero self-joins.",
          "zh": "`LAG(temp_c)` 无需自连接即可读取上一时刻读数。"
        }
      },
      {
        "line": 4,
        "state": [
          {
            "k": "frame",
            "v": "2 PRECEDING..CURRENT"
          }
        ],
        "out": [
          "06:00 | -4 | NULL | -4.0",
          "07:00 | -7 | -3 | -5.5"
        ],
        "explain": {
          "hu": "A `ROWS BETWEEN 2 PRECEDING AND CURRENT ROW` pontosan 3 soros gördülő ablakot képez.",
          "en": "`ROWS BETWEEN 2 PRECEDING AND CURRENT ROW` forms an exact 3-row rolling window.",
          "zh": "`ROWS BETWEEN 2 PRECEDING AND CURRENT ROW` 构成精确 3 行滑动窗口。"
        }
      }
    ],
    "quiz": {
      "q": {
        "hu": "Mit ad vissza a `LAG(temp_c)` a partíció legelső sorában?",
        "en": "What does `LAG(temp_c)` return for the very first row in a partition?",
        "zh": "分区第一行调用 `LAG(temp_c)` 返回什么？"
      },
      "opts": [
        {
          "hu": "NULL (hacsak nem adsz meg alapértéket)",
          "en": "NULL (unless a default argument is provided)",
          "zh": "NULL（除非指定第三个默认参数）"
        },
        {
          "hu": "0",
          "en": "0",
          "zh": "0"
        },
        {
          "hu": "Az utolsó sor értékét",
          "en": "The last row's value",
          "zh": "最后一行的值"
        }
      ],
      "ans": 0,
      "exp": {
        "hu": "Mivel nincs előző sor, `LAG` alapból `NULL`-t ad vissza (vagy a opcionális 3. paramétert).",
        "en": "With no preceding row, `LAG` returns `NULL` unless you supply a default 3rd argument.",
        "zh": "没有前驱行时默认返回 `NULL`，除非提供默认参数。"
      }
    }
  },
  {
    "id": "17-jsonb-pg17-jsontable",
    "num": 17,
    "track": "joins_ctes",
    "tier": "free",
    "title": {
      "hu": "JSONB és PostgreSQL 17 JSON_TABLE",
      "en": "JSONB Operators & PostgreSQL 17 JSON_TABLE",
      "zh": "JSONB 运算符与 PostgreSQL 17 JSON_TABLE"
    },
    "summary": {
      "hu": "Tárolj és kérdezz le félig strukturált JSONB adatokat, majd alakítsd táblává a PG17 `JSON_TABLE` segítségével.",
      "en": "Query semi-structured JSONB payloads and project them into relational rows with PG17 `JSON_TABLE`.",
      "zh": "查询半结构化 JSONB 载荷，并用 PG17 `JSON_TABLE` 直接展开为关系表行。"
    },
    "agenticNote": {
      "hu": "Az LLM tool-hívások és MCP üzenetek JSONB-ben tárolhatók, majd `JSON_TABLE`-lel azonnal SQL-analitikává alakíthatók.",
      "en": "Store raw LLM tool calls in JSONB and project typed columns effortlessly with PG17 `JSON_TABLE`.",
      "zh": "将大模型工具调用原文存入 JSONB，并用 PG17 `JSON_TABLE` 零胶水展开为强类型列。"
    },
    "code": "SELECT jt.station, jt.temp_c\nFROM raw_payloads rp,\nJSON_TABLE(\n  rp.body, '$.readings[*]'\n  COLUMNS (\n    station TEXT PATH '$.name',\n    temp_c  INT  PATH '$.temp' NULL ON EMPTY\n  )\n) AS jt\nWHERE rp.body @> '{\"source\":\"iot\"}';",
    "steps": [
      {
        "line": 9,
        "state": [
          {
            "k": "operator",
            "v": "@> GIN-indexable"
          }
        ],
        "out": [],
        "explain": {
          "hu": "A `@>` tartalmazás operátor villámgyorsan kihasználja a `GIN` indexet JSONB oszlopon.",
          "en": "The `@>` containment operator leverages a `GIN` index on JSONB columns.",
          "zh": "`@>` 包含运算符可直接利用 JSONB 上的 `GIN` 索引。"
        }
      },
      {
        "line": 2,
        "state": [
          {
            "k": "pg17_feature",
            "v": "SQL/JSON JSON_TABLE"
          }
        ],
        "out": [
          "Hill | -7",
          "Lake | NULL"
        ],
        "explain": {
          "hu": "A PostgreSQL 17 `JSON_TABLE` SQL-szabványos JSONPath segítségével bontja típusos oszlopokra a beágyazott tömböt.",
          "en": "PostgreSQL 17 `JSON_TABLE` expands nested JSON arrays into strictly typed columns via JSONPath.",
          "zh": "PostgreSQL 17 `JSON_TABLE` 通过标准 JSONPath 将嵌套数组展开为强类型关系列。"
        }
      }
    ],
    "quiz": {
      "q": {
        "hu": "Melyik operátor képes GIN indexet használni JSONB kulcs-érték kereséshez?",
        "en": "Which operator can leverage a GIN index for JSONB containment search?",
        "zh": "哪个运算符可在 JSONB 列上利用 GIN 索引进行包含查询？"
      },
      "opts": [
        {
          "hu": "@>",
          "en": "@>",
          "zh": "@>"
        },
        {
          "hu": "LIKE",
          "en": "LIKE",
          "zh": "LIKE"
        },
        {
          "hu": "||",
          "en": "||",
          "zh": "||"
        }
      ],
      "ans": 0,
      "exp": {
        "hu": "A `@>` (contains) operátor a szabványos GIN-indexelt JSONB keresési minta.",
        "en": "The `@>` containment operator is the idiomatic GIN-accelerated JSONB filter.",
        "zh": "`@>` 包含运算符是 GIN 加速 JSONB 查询的标准写法。"
      }
    }
  },
  {
    "id": "18-arrays-unnest-ranges",
    "num": 18,
    "track": "joins_ctes",
    "tier": "free",
    "title": {
      "hu": "Tömbök (ARRAY), UNNEST és időtartományok (TSTZRANGE)",
      "en": "Arrays, UNNEST & Exclusion Constraints with TSTZRANGE",
      "zh": "数组、UNNEST 与时间范围排他约束"
    },
    "summary": {
      "hu": "Dolgozz PostgreSQL tömbökkel és tiltasd ki az átfedő foglalásokat `EXCLUDE USING gist`-tel.",
      "en": "Manipulate native arrays and prevent overlapping schedules with `TSTZRANGE` exclusion constraints.",
      "zh": "操作原生数组，并用 `TSTZRANGE` 排他约束彻底杜绝时段重叠。"
    },
    "agenticNote": {
      "hu": "Ütemező ágensek nem tudnak dupla időpontot foglalni, ha a tábla adatbázis-szinten tiltja az átfedő `TSTZRANGE` tartományokat.",
      "en": "Scheduling agents can never double-book a room when PostgreSQL enforces a `TSTZRANGE` exclusion constraint.",
      "zh": "数据库层启用 `TSTZRANGE` 排他约束后，日程智能体永远不会制造撞期预约。"
    },
    "code": "CREATE EXTENSION IF NOT EXISTS btree_gist;\nCREATE TABLE lab_bookings (\n  room_id INT NOT NULL,\n  slot TSTZRANGE NOT NULL,\n  tags TEXT[] NOT NULL DEFAULT '{}',\n  EXCLUDE USING gist (room_id WITH =, slot WITH &&)\n);",
    "steps": [
      {
        "line": 3,
        "state": [
          {
            "k": "type",
            "v": "TSTZRANGE"
          }
        ],
        "out": [],
        "explain": {
          "hu": "A `TSTZRANGE` egyetlen oszlopban tárolja a `[kezdő, záró)` időablakot.",
          "en": "`TSTZRANGE` encodes a half-open `[start, end)` time window in one atomic value.",
          "zh": "`TSTZRANGE` 在单列中封装 `[start, end)` 时间区间。"
        }
      },
      {
        "line": 5,
        "state": [
          {
            "k": "constraint",
            "v": "EXCLUDE USING gist (&&)"
          }
        ],
        "out": [
          "CREATE TABLE"
        ],
        "explain": {
          "hu": "Az `&&` átfedés operátorra épülő GiST kizárási megszorítás atomi védelmet ad dupla foglalás ellen.",
          "en": "The GiST exclusion constraint with `&&` (overlaps) blocks double bookings atomically.",
          "zh": "基于 GiST 与 `&&` 重叠运算符的排他约束可原子级阻止撞期。"
        }
      }
    ],
    "quiz": {
      "q": {
        "hu": "Melyik PostgreSQL operátor ellenőrzi, hogy két tartomány (`TSTZRANGE`) átfed-e?",
        "en": "Which operator checks whether two ranges (`TSTZRANGE`) overlap?",
        "zh": "哪个运算符检测两个时间范围是否重叠？"
      },
      "opts": [
        {
          "hu": "&&",
          "en": "&&",
          "zh": "&&"
        },
        {
          "hu": "<->",
          "en": "<->",
          "zh": "<->"
        },
        {
          "hu": "=~",
          "en": "=~",
          "zh": "=~"
        }
      ],
      "ans": 0,
      "exp": {
        "hu": "Az `&&` az átfedés (overlaps) operátor tömbökön és tartományokon egyaránt.",
        "en": "`&&` is the overlaps operator for both ranges and arrays.",
        "zh": "`&&` 是范围与数组通用的重叠运算符。"
      }
    }
  },
  {
    "id": "19-btree-composite-indexes",
    "num": 19,
    "track": "postgres_internals",
    "tier": "free",
    "title": {
      "hu": "B-tree, összetett és részleges (Partial) indexek",
      "en": "B-Tree, Composite & Partial Indexes",
      "zh": "B-Tree、复合索引与部分索引"
    },
    "summary": {
      "hu": "Tervezz villámgyors indexeket az egyenlőség-előbb szabállyal és `WHERE` részleges szűréssel.",
      "en": "Design lean indexes with equality-first column ordering, `INCLUDE`, and `WHERE` partial filters.",
      "zh": "按等值列优先、`INCLUDE` 覆盖与 `WHERE` 部分条件打造轻量极速索引。"
    },
    "agenticNote": {
      "hu": "Az aktív ágens-feladatok sorának (`WHERE status = 'queued'`) részleges indexe 99%-kal kisebb marad, mint a teljes táblaindex.",
      "en": "A partial index `WHERE status = 'queued'` keeps agent job queues 99% smaller and blazingly fast.",
      "zh": "针对 `WHERE status = 'queued'` 的部分索引比全表索引小 99%，让任务队列极速响应。"
    },
    "code": "CREATE INDEX CONCURRENTLY idx_readings_active_station\nON weather_readings (station_id, recorded_at DESC)\nINCLUDE (temp_c)\nWHERE temp_c IS NOT NULL;",
    "steps": [
      {
        "line": 0,
        "state": [
          {
            "k": "locking",
            "v": "CONCURRENTLY (no write lock)"
          }
        ],
        "out": [],
        "explain": {
          "hu": "A `CONCURRENTLY` éles rendszerben írásblokkolás nélkül építi fel az indexet.",
          "en": "`CONCURRENTLY` builds the index online without blocking production writes.",
          "zh": "`CONCURRENTLY` 在线建索引，不阻塞生产写入。"
        }
      },
      {
        "line": 2,
        "state": [
          {
            "k": "scan_type",
            "v": "Index Only Scan"
          }
        ],
        "out": [],
        "explain": {
          "hu": "Az `INCLUDE (temp_c)` engedi, hogy a Postgres a tábla (heap) érintése nélkül válaszoljon.",
          "en": "`INCLUDE (temp_c)` unlocks Index-Only Scans without touching heap pages.",
          "zh": "`INCLUDE (temp_c)` 实现仅索引扫描，免除回表开销。"
        }
      },
      {
        "line": 3,
        "state": [
          {
            "k": "partial",
            "v": "WHERE temp_c IS NOT NULL"
          }
        ],
        "out": [
          "CREATE INDEX"
        ],
        "explain": {
          "hu": "Az offline (`NULL`) sorok ki sem kerülnek az indexbe — kisebb méret, gyorsabb karbantartás.",
          "en": "Offline `NULL` rows stay out of the index completely, saving RAM and write I/O.",
          "zh": "离线 `NULL` 行完全不进入索引，显著节省内存与写 IO。"
        }
      }
    ],
    "quiz": {
      "q": {
        "hu": "Miért érdemes `CREATE INDEX CONCURRENTLY`-t használni éles táblán?",
        "en": "Why use `CREATE INDEX CONCURRENTLY` on a live production table?",
        "zh": "为什么生产环境大表应使用 `CREATE INDEX CONCURRENTLY`？"
      },
      "opts": [
        {
          "hu": "Nem blokkolja az INSERT/UPDATE/DELETE műveleteket",
          "en": "It does not block concurrent INSERT/UPDATE/DELETE writes",
          "zh": "不会阻塞并发的增删改写入"
        },
        {
          "hu": "Kétszer gyorsabban elkészül",
          "en": "It finishes twice as fast",
          "zh": "构建速度翻倍"
        },
        {
          "hu": "Kevesebb lemezterületet igényel",
          "en": "Uses less disk space",
          "zh": "占用更少磁盘"
        }
      ],
      "ans": 0,
      "exp": {
        "hu": "A normál `CREATE INDEX` blokkolja az írásokat; a `CONCURRENTLY` két menetben, írászár nélkül épít.",
        "en": "Standard `CREATE INDEX` blocks writes; `CONCURRENTLY` builds online without blocking DML.",
        "zh": "普通建索引会锁写；`CONCURRENTLY` 在线无阻塞构建。"
      }
    }
  },
  {
    "id": "20-explain-analyze",
    "num": 20,
    "track": "postgres_internals",
    "tier": "free",
    "title": {
      "hu": "EXPLAIN (ANALYZE, BUFFERS) tervolvasás",
      "en": "Reading EXPLAIN (ANALYZE, BUFFERS) Plans",
      "zh": "读懂 EXPLAIN (ANALYZE, BUFFERS) 执行计划"
    },
    "summary": {
      "hu": "Azonosítsd a lassú Seq Scan-eket, a rossz sorbecsléseket és a Shared Hit / Read arányt.",
      "en": "Spot Seq Scans, row-estimate skew, and buffer cache hit ratios before shipping queries.",
      "zh": "上线前识别全表扫描、行数估算偏差与缓冲池命中率。"
    },
    "agenticNote": {
      "hu": "Az autonóm SQL optimalizáló ágensek `EXPLAIN (ANALYZE, BUFFERS, FORMAT JSON)` kimenetet elemeznek, nem találgatnak.",
      "en": "Autonomous SQL tuning agents parse `EXPLAIN (ANALYZE, BUFFERS, FORMAT JSON)` instead of guessing.",
      "zh": "自主 SQL 调优智能体直接解析 JSON 格式执行计划，而非凭空猜测。"
    },
    "code": "EXPLAIN (ANALYZE, BUFFERS)\nSELECT station_id, temp_c\nFROM weather_readings\nWHERE station_id = 42 AND temp_c IS NOT NULL\nORDER BY recorded_at DESC\nLIMIT 5;",
    "steps": [
      {
        "line": 0,
        "state": [
          {
            "k": "flags",
            "v": "ANALYZE + BUFFERS"
          }
        ],
        "out": [],
        "explain": {
          "hu": "A `BUFFERS` megmutatja a valódi I/O költséget (shared hit vs read), ami sokkal stabilabb a puszta időnél.",
          "en": "`BUFFERS` exposes true I/O work (shared hits vs disk reads), which is far steadier than wall time.",
          "zh": "`BUFFERS` 揭示真实 IO 开销（缓存命中 vs 磁盘读取），比单纯耗时更可靠。"
        }
      },
      {
        "line": 5,
        "state": [
          {
            "k": "plan",
            "v": "Index Only Scan (4 buffers)"
          }
        ],
        "out": [
          "Index Only Scan using idx_readings_active_station (actual time=0.02..0.04 rows=5)",
          "Buffers: shared hit=4",
          "Execution Time: 0.08 ms"
        ],
        "explain": {
          "hu": "4 memóriában lévő lapból, 0.08 ms alatt teljesül a lekérdezés — nincs Seq Scan, nincs Sort.",
          "en": "Served from 4 cached pages in 0.08 ms — zero sequential scan and zero external sort.",
          "zh": "仅访问 4 个缓存页，0.08ms 完成，无全表扫描与外部排序。"
        }
      }
    ],
    "quiz": {
      "q": {
        "hu": "Mit jelent a `Buffers: shared hit=4` az EXPLAIN kimenetben?",
        "en": "What does `Buffers: shared hit=4` mean in EXPLAIN output?",
        "zh": "EXPLAIN 中的 `Buffers: shared hit=4` 表示什么？"
      },
      "opts": [
        {
          "hu": "4 adatlap közvetlenül a PostgreSQL memóriájából (shared_buffers) érkezett",
          "en": "4 pages were served directly from PostgreSQL shared memory cache",
          "zh": "4 个数据页直接命中 PostgreSQL 共享内存缓冲池"
        },
        {
          "hu": "4 sor törlődött",
          "en": "4 rows were deleted",
          "zh": "删除了 4 行"
        },
        {
          "hu": "4 lemezhiba történt",
          "en": "4 disk errors occurred",
          "zh": "发生了 4 次磁盘错误"
        }
      ],
      "ans": 0,
      "exp": {
        "hu": "`shared hit` = RAM gyorsítótár találat; `shared read` = olvasás az OS-ből / lemezről.",
        "en": "`shared hit` means served from shared_buffers RAM; `shared read` means fetched from OS/disk.",
        "zh": "`shared hit` 表示命中内存缓存，`shared read` 表示需从操作系统或磁盘读取。"
      }
    }
  },
  {
    "id": "21-mvcc-transactions",
    "num": 21,
    "track": "postgres_internals",
    "tier": "free",
    "title": {
      "hu": "Tranzakciók, ACID és MVCC izolációs szintek",
      "en": "Transactions, ACID & MVCC Isolation Levels",
      "zh": "事务、ACID 与 MVCC 隔离级别"
    },
    "summary": {
      "hu": "Értsd meg, hogyan nem blokkolják egymást az olvasók és írók MVCC-ben, és mikor kell `SERIALIZABLE`.",
      "en": "Understand how MVCC lets readers never block writers and when to escalate to `REPEATABLE READ` or `SERIALIZABLE`.",
      "zh": "理解 MVCC 如何实现读写互不阻塞，以及何时升级隔离级别。"
    },
    "agenticNote": {
      "hu": "Többlépéses ágens-eszközök (pl. egyenleg-átutalás) mindig egyetlen tranzakcióban futnak, hogy hiba esetén teljes `ROLLBACK` történjen.",
      "en": "Multi-step agent mutations must execute inside one transaction so any tool error triggers a clean `ROLLBACK`.",
      "zh": "多步智能体写操作必须包裹在单事务内，出错即完整 `ROLLBACK`。"
    },
    "code": "BEGIN ISOLATION LEVEL REPEATABLE READ;\n  UPDATE wallets SET balance_cents = balance_cents - 5000\n   WHERE user_id = 1 AND balance_cents >= 5000;\n  UPDATE wallets SET balance_cents = balance_cents + 5000\n   WHERE user_id = 2;\nCOMMIT;",
    "steps": [
      {
        "line": 0,
        "state": [
          {
            "k": "isolation",
            "v": "REPEATABLE READ"
          }
        ],
        "out": [],
        "explain": {
          "hu": "A `REPEATABLE READ` konzisztens pillanatképet (snapshot) rögzít a tranzakció egészére.",
          "en": "`REPEATABLE READ` freezes a single consistent MVCC snapshot for the whole transaction.",
          "zh": "`REPEATABLE READ` 为整个事务固定一致的 MVCC 快照。"
        }
      },
      {
        "line": 1,
        "state": [
          {
            "k": "guard",
            "v": "balance_cents >= 5000"
          }
        ],
        "out": [],
        "explain": {
          "hu": "Az atomi feltétel megakadályozza a negatív egyenleget párhuzamos kérelmek esetén is.",
          "en": "The atomic balance guard prevents overdrafts under concurrent requests.",
          "zh": "原子余额条件在高并发下也能防止透支。"
        }
      },
      {
        "line": 5,
        "state": [
          {
            "k": "status",
            "v": "COMMITTED"
          }
        ],
        "out": [
          "BEGIN",
          "UPDATE 1",
          "UPDATE 1",
          "COMMIT"
        ],
        "explain": {
          "hu": "A `COMMIT` egyszerre teszi láthatóvá mindkét módosítást; hiba esetén egyik sem marad meg.",
          "en": "`COMMIT` publishes both updates atomically; any failure rolls back the entire transfer.",
          "zh": "`COMMIT` 原子发布两笔变更，任一步失败则整体回滚。"
        }
      }
    ],
    "quiz": {
      "q": {
        "hu": "Mi a PostgreSQL alapértelmezett tranzakciós izolációs szintje?",
        "en": "What is PostgreSQL's default transaction isolation level?",
        "zh": "PostgreSQL 默认的事务隔离级别是什么？"
      },
      "opts": [
        {
          "hu": "READ COMMITTED",
          "en": "READ COMMITTED",
          "zh": "READ COMMITTED"
        },
        {
          "hu": "READ UNCOMMITTED",
          "en": "READ UNCOMMITTED",
          "zh": "READ UNCOMMITTED"
        },
        {
          "hu": "SERIALIZABLE",
          "en": "SERIALIZABLE",
          "zh": "SERIALIZABLE"
        }
      ],
      "ans": 0,
      "exp": {
        "hu": "A PostgreSQL alapértelmezett izolációja a `READ COMMITTED`, amelyben nincs dirty read.",
        "en": "PostgreSQL defaults to `READ COMMITTED`, preventing dirty reads while keeping concurrency high.",
        "zh": "PostgreSQL 默认使用 `READ COMMITTED`，杜绝脏读并保持高并发。"
      }
    }
  },
  {
    "id": "22-skip-locked-queues",
    "num": 22,
    "track": "postgres_internals",
    "tier": "free",
    "title": {
      "hu": "Párhuzamos munkasorok: FOR UPDATE SKIP LOCKED",
      "en": "Concurrent Job Queues with FOR UPDATE SKIP LOCKED",
      "zh": "高并发任务队列：FOR UPDATE SKIP LOCKED"
    },
    "summary": {
      "hu": "Építs zár-versengés nélküli, megbízható feladat-sort közvetlenül PostgreSQL-ben.",
      "en": "Build a rock-solid, contention-free background job queue right inside PostgreSQL.",
      "zh": "无需额外中间件，直接在 PostgreSQL 中构建无锁争用任务队列。"
    },
    "agenticNote": {
      "hu": "Több tucat párhuzamos AI worker ágens biztonságosan szedheti ki a következő feladatot a `SKIP LOCKED` mintával, dupla feldolgozás nélkül.",
      "en": "Dozens of parallel AI agent workers can claim jobs safely with `SKIP LOCKED` and zero duplicate runs.",
      "zh": "数十个并行 AI 工作智能体可用 `SKIP LOCKED` 安全认领任务，绝不重复执行。"
    },
    "code": "WITH next_job AS (\n  SELECT id\n  FROM agent_jobs\n  WHERE status = 'queued'\n  ORDER BY priority DESC, created_at ASC\n  FOR UPDATE SKIP LOCKED\n  LIMIT 1\n)\nUPDATE agent_jobs j\nSET status = 'running', started_at = now()\nFROM next_job\nWHERE j.id = next_job.id\nRETURNING j.id, j.payload;",
    "steps": [
      {
        "line": 5,
        "state": [
          {
            "k": "lock_mode",
            "v": "FOR UPDATE SKIP LOCKED"
          }
        ],
        "out": [],
        "explain": {
          "hu": "A `SKIP LOCKED` átugorja a más worker által már zárolt sorokat — nincs várakozás!",
          "en": "`SKIP LOCKED` jumps straight over rows locked by other workers — zero queue head-of-line blocking.",
          "zh": "`SKIP LOCKED` 直接跳过已被其他工作进程锁定的行，彻底消除队头阻塞。"
        }
      },
      {
        "line": 8,
        "state": [
          {
            "k": "claimed_id",
            "v": "job #409"
          }
        ],
        "out": [
          "409 | {\"task\":\"audit_sql\"}"
        ],
        "explain": {
          "hu": "Egyetlen atomi CTE+UPDATE lefoglalja a feladatot és visszaadja a munkapayloadot.",
          "en": "A single atomic CTE+UPDATE claims the job and returns its payload to the worker.",
          "zh": "单条原子 CTE+UPDATE 完成认领并返回任务载荷。"
        }
      }
    ],
    "quiz": {
      "q": {
        "hu": "Mit csinál a `FOR UPDATE SKIP LOCKED`, ha egy sort már egy másik worker zárol?",
        "en": "What does `FOR UPDATE SKIP LOCKED` do when a row is already locked by another worker?",
        "zh": "当某行已被其他工作进程锁定时，`FOR UPDATE SKIP LOCKED` 会怎样做？"
      },
      "opts": [
        {
          "hu": "Átugorja, és a következő szabad sort választja ki",
          "en": "Skips it and picks the next unlocked row",
          "zh": "跳过该行，立即选取下一条未锁定行"
        },
        {
          "hu": "Hibát dob",
          "en": "Raises an error",
          "zh": "抛出异常"
        },
        {
          "hu": "Blokkolva vár a feloldásig",
          "en": "Blocks until unlocked",
          "zh": "阻塞等待解锁"
        }
      ],
      "ans": 0,
      "exp": {
        "hu": "Ez teszi a PostgreSQL-t ideális, tranzakciós feladat-sorrá párhuzamos ágensekhez.",
        "en": "This makes PostgreSQL a battle-tested transactional job queue for parallel agents.",
        "zh": "这让 PostgreSQL 成为多智能体并行的可靠事务型队列。"
      }
    }
  },
  {
    "id": "23-vacuum-bloat",
    "num": 23,
    "track": "postgres_internals",
    "tier": "free",
    "title": {
      "hu": "VACUUM, autovacuum és HOT frissítések",
      "en": "VACUUM, Autovacuum & HOT Updates",
      "zh": "VACUUM、自动清理与 HOT 更新"
    },
    "summary": {
      "hu": "Értsd meg, miért keletkeznek halott sorverziók MVCC-ben, és hogyan tartja tisztán az autovacuum a táblát.",
      "en": "Understand dead tuples under MVCC, fillfactor tuning, and why autovacuum keeps throughput steady.",
      "zh": "理解 MVCC 死元组机制、填充因子调优与 autovacuum 稳定吞吐的原理。"
    },
    "agenticNote": {
      "hu": "A gyakran frissülő ágens-állapottábláknál a `fillfactor = 80` lehetővé teszi a HOT (Heap-Only Tuple) frissítést indexírás nélkül.",
      "en": "Setting `fillfactor = 80` on hot agent-state tables enables Heap-Only Tuple (HOT) updates without index churn.",
      "zh": "为高频更新的智能体状态表设置 `fillfactor = 80` 可触发 HOT 更新，避免索引膨胀。"
    },
    "code": "ALTER TABLE agent_jobs SET (\n  fillfactor = 80,\n  autovacuum_vacuum_scale_factor = 0.05\n);\nSELECT relname, n_live_tup, n_dead_tup, last_autovacuum\nFROM pg_stat_user_tables\nWHERE relname = 'agent_jobs';",
    "steps": [
      {
        "line": 1,
        "state": [
          {
            "k": "fillfactor",
            "v": "80% (20% free per page)"
          }
        ],
        "out": [],
        "explain": {
          "hu": "A 20% szabad hely az adatlapokon engedi, hogy a nem-indexelt állapotfrissítés helyben történjen (HOT).",
          "en": "Leaving 20% free page space lets non-indexed column updates stay on the same page (HOT).",
          "zh": "每页预留 20% 空间，使非索引列更新在同页内完成 HOT 更新。"
        }
      },
      {
        "line": 4,
        "state": [
          {
            "k": "monitor",
            "v": "pg_stat_user_tables"
          }
        ],
        "out": [
          "agent_jobs | 12400 | 310 | 2026-01-15 07:55Z"
        ],
        "explain": {
          "hu": "A `pg_stat_user_tables` nézet élőben mutatja az élő/halott sorok arányát és az utolsó autovacuum idejét.",
          "en": "`pg_stat_user_tables` tracks live vs dead tuple counts and autovacuum recency.",
          "zh": "`pg_stat_user_tables` 实时监控活/死元组比例及上次自动清理时间。"
        }
      }
    ],
    "quiz": {
      "q": {
        "hu": "Miért nem szabad globálisan kikapcsolni az `autovacuum`-ot PostgreSQL-ben?",
        "en": "Why must you never globally disable `autovacuum` in PostgreSQL?",
        "zh": "为什么绝不能在 PostgreSQL 中全局关闭 `autovacuum`？"
      },
      "opts": [
        {
          "hu": "Táblabloat és Transaction ID wraparound leállás következne be",
          "en": "It leads to severe table bloat and Transaction ID wraparound shutdown",
          "zh": "会导致严重表膨胀以及事务 ID 回卷停机"
        },
        {
          "hu": "Megszűnik a SELECT támogatás",
          "en": "SELECT stops working",
          "zh": "SELECT 会停止工作"
        },
        {
          "hu": "Törli az indexeket",
          "en": "Deletes all indexes",
          "zh": "会删除索引"
        }
      ],
      "ans": 0,
      "exp": {
        "hu": "Az autovacuum visszanyeri a halott sorok helyét és befagyasztja a régi XID-ket.",
        "en": "Autovacuum reclaims dead tuple space and freezes old transaction IDs.",
        "zh": "autovacuum 回收死元组空间并冻结旧事务 ID。"
      }
    }
  },
  {
    "id": "24-partitioning",
    "num": 24,
    "track": "postgres_internals",
    "tier": "free",
    "title": {
      "hu": "Deklaratív táblaparticionálás idősorokhoz",
      "en": "Declarative Table Partitioning for Time-Series",
      "zh": "时间序列声明式表分区"
    },
    "summary": {
      "hu": "Darabold a milliárdsoros telemetriát havi partíciókra `PARTITION BY RANGE`-dzsel és azonnali `DROP TABLE`-lel.",
      "en": "Slice billion-row telemetry into monthly partitions for instant partition pruning and O(1) retention drops.",
      "zh": "用 `PARTITION BY RANGE` 按月切分十亿级遥测表，实现分区裁剪与 O(1) 过期清理。"
    },
    "agenticNote": {
      "hu": "Az AI naplótáblák (agent_traces) havi partícionálása lehetővé teszi, hogy a régi logokat 1 ms alatt töröld VACUUM terhelés nélkül.",
      "en": "Monthly partitioning of `agent_traces` drops 90-day-old logs in 1 ms with zero VACUUM bloat.",
      "zh": "按月分区存储智能体追踪日志，清理过期数据时 1 毫秒直接 DROP，无任何 VACUUM 负担。"
    },
    "code": "CREATE TABLE agent_traces (\n  id BIGINT GENERATED ALWAYS AS IDENTITY,\n  created_at TIMESTAMPTZ NOT NULL,\n  tool_name TEXT NOT NULL,\n  latency_ms INT NOT NULL\n) PARTITION BY RANGE (created_at);\n\nCREATE TABLE agent_traces_2026_01 PARTITION OF agent_traces\n  FOR VALUES FROM ('2026-01-01') TO ('2026-02-01');",
    "steps": [
      {
        "line": 5,
        "state": [
          {
            "k": "strategy",
            "v": "RANGE (created_at)"
          }
        ],
        "out": [],
        "explain": {
          "hu": "A partíciós kulcsnak (`created_at`) szerepelnie kell minden egyedi és elsődleges kulcsban.",
          "en": "The partition key (`created_at`) enables automatic partition pruning during planning.",
          "zh": "分区键 `created_at` 让优化器在规划阶段自动裁剪无关分区。"
        }
      },
      {
        "line": 7,
        "state": [
          {
            "k": "child_table",
            "v": "agent_traces_2026_01"
          }
        ],
        "out": [
          "CREATE TABLE",
          "CREATE TABLE"
        ],
        "explain": {
          "hu": "Egy januári lekérdezés csak a `2026_01` partíciót nyitja meg, a többi hónapot teljesen kihagyja.",
          "en": "A January query touches only `agent_traces_2026_01`, skipping every other month.",
          "zh": "一月查询仅扫描 `2026_01` 分区，其余月份完全跳过。"
        }
      }
    ],
    "quiz": {
      "q": {
        "hu": "Mi a legnagyobb előnye egy lejárt partíció eldobásának (`DROP TABLE`) a `DELETE FROM`-mal szemben?",
        "en": "What is the biggest advantage of dropping an expired partition vs running `DELETE FROM`?",
        "zh": "删除过期分区表 (`DROP TABLE`) 相比 `DELETE FROM` 最大的优势是什么？"
      },
      "opts": [
        {
          "hu": "Azonnali, nem hagy halott sorokat és nem terheli a VACUUM-ot",
          "en": "Instantaneous, leaves zero dead tuples and zero VACUUM overhead",
          "zh": "瞬间完成，不产生死元组且零 VACUUM 负担"
        },
        {
          "hu": "Visszaállítható UNDO-val",
          "en": "Can be undone later",
          "zh": "事后可撤销"
        },
        {
          "hu": "Tömöríti a többi partíciót",
          "en": "Compresses remaining partitions",
          "zh": "会自动压缩其他分区"
        }
      ],
      "ans": 0,
      "exp": {
        "hu": "A `DROP TABLE` egyszerű fájlrendszer-felszabadítás, míg a nagy `DELETE` millió halott tuple-t generál.",
        "en": "`DROP TABLE` unlinks the partition file immediately instead of generating millions of dead tuples.",
        "zh": "`DROP TABLE` 直接释放物理文件，避免大规模 `DELETE` 制造海量死元组。"
      }
    }
  },
  {
    "id": "25-fulltext-trgm",
    "num": 25,
    "track": "postgres_internals",
    "tier": "free",
    "title": {
      "hu": "Teljes szöveges keresés (tsvector) és pg_trgm",
      "en": "Full-Text Search (tsvector) & pg_trgm Fuzzy Match",
      "zh": "全文检索（tsvector）与 pg_trgm 模糊匹配"
    },
    "summary": {
      "hu": "Építs hibrid kulcsszó-keresőt generált `tsvector` oszloppal és `GIN` indexszel külső motor nélkül.",
      "en": "Build a fast lexical search engine with generated `tsvector` columns and GIN indexes right inside Postgres.",
      "zh": "用生成列 `tsvector` 与 GIN 索引在 Postgres 内部构建高速词法搜索引擎。"
    },
    "agenticNote": {
      "hu": "A hibrid RAG (BM25/tsvector + pgvector) messze pontosabb pontos cikkszámokra és hibaüzenetekre, mint a puszta vektoros keresés!",
      "en": "Hybrid RAG (lexical `tsvector` + semantic `pgvector`) dramatically outperforms vector-only search on exact codes and error IDs.",
      "zh": "混合 RAG（词法 `tsvector` + 语义 `pgvector`）在精确错误码与专有名词检索上远胜纯向量检索。"
    },
    "code": "ALTER TABLE docs ADD COLUMN fts tsvector\n  GENERATED ALWAYS AS (to_tsvector('english', title || ' ' || body)) STORED;\nCREATE INDEX idx_docs_fts ON docs USING GIN (fts);\n\nSELECT id, title, ts_rank(fts, q) AS score\nFROM docs, websearch_to_tsquery('english', 'postgres vacuum') AS q\nWHERE fts @@ q\nORDER BY score DESC LIMIT 5;",
    "steps": [
      {
        "line": 1,
        "state": [
          {
            "k": "column",
            "v": "GENERATED ALWAYS ... STORED"
          }
        ],
        "out": [],
        "explain": {
          "hu": "A tárolt generált oszlop automatikusan frissül minden INSERT/UPDATE során — nincs szükség triggerre.",
          "en": "A stored generated column stays automatically in sync on every write — zero trigger boilerplate.",
          "zh": "持久化生成列随每次写入自动更新，无需手动编写触发器。"
        }
      },
      {
        "line": 5,
        "state": [
          {
            "k": "query_parser",
            "v": "websearch_to_tsquery"
          }
        ],
        "out": [
          "12 | Autovacuum Tuning | 0.61"
        ],
        "explain": {
          "hu": "A `websearch_to_tsquery` biztonságosan kezeli a felhasználói és LLM keresőkifejezéseket szintaktikai hiba nélkül.",
          "en": "`websearch_to_tsquery` safely parses user and LLM search strings without syntax errors.",
          "zh": "`websearch_to_tsquery` 安全解析用户输入与大模型搜索词，永不报语法错。"
        }
      }
    ],
    "quiz": {
      "q": {
        "hu": "Melyik függvény parszolja biztonságosan a nyers felhasználói keresést (idézőjelek, OR, mínusz) `tsquery`-vé?",
        "en": "Which function safely parses raw user search syntax (quotes, OR, minus) into a `tsquery`?",
        "zh": "哪个函数可安全将原始搜索语句解析为 `tsquery`？"
      },
      "opts": [
        {
          "hu": "websearch_to_tsquery",
          "en": "websearch_to_tsquery",
          "zh": "websearch_to_tsquery"
        },
        {
          "hu": "raw_tsquery",
          "en": "raw_tsquery",
          "zh": "raw_tsquery"
        },
        {
          "hu": "regex_to_ts",
          "en": "regex_to_ts",
          "zh": "regex_to_ts"
        }
      ],
      "ans": 0,
      "exp": {
        "hu": "A `websearch_to_tsquery` Google-szerű keresést támogat és sosem dob hibát furcsa írásjelekre.",
        "en": "`websearch_to_tsquery` supports Google-like syntax and never throws parse errors on punctuation.",
        "zh": "`websearch_to_tsquery` 支持类搜索引擎语法且不会因标点报错。"
      }
    }
  },
  {
    "id": "26-views-matviews",
    "num": 26,
    "track": "production",
    "tier": "free",
    "title": {
      "hu": "Nézetek (VIEW) és Materialized View frissítés",
      "en": "Views & CONCURRENTLY Refreshed Materialized Views",
      "zh": "视图与并发刷新的物化视图"
    },
    "summary": {
      "hu": "Kapszulázz összetett riportokat `VIEW`-kba és gyorsítsd meg a dashboardokat `MATERIALIZED VIEW`-val.",
      "en": "Encapsulate complex joins in views and cache heavy dashboards with `REFRESH MATERIALIZED VIEW CONCURRENTLY`.",
      "zh": "用视图封装复杂关联，并用并发刷新物化视图为仪表盘加速。"
    },
    "agenticNote": {
      "hu": "Adj csak olvasásra szánt `VIEW`-kat az analitikai ágenseknek, így elrejted a belső táblákat és az érzékeny PII mezőket.",
      "en": "Expose curated read-only `VIEW`s to analytics agents to hide internal tables and sensitive PII columns.",
      "zh": "向分析智能体开放精选只读视图，隐藏底层表结构与敏感隐私字段。"
    },
    "code": "CREATE MATERIALIZED VIEW mv_daily_weather AS\nSELECT date_trunc('day', recorded_at) AS day,\n       station_id,\n       MAX(temp_c) AS max_c,\n       MIN(temp_c) AS min_c\nFROM weather_readings\nWHERE temp_c IS NOT NULL\nGROUP BY 1, 2;\nCREATE UNIQUE INDEX ON mv_daily_weather (day, station_id);\nREFRESH MATERIALIZED VIEW CONCURRENTLY mv_daily_weather;",
    "steps": [
      {
        "line": 8,
        "state": [
          {
            "k": "prerequisite",
            "v": "UNIQUE INDEX required"
          }
        ],
        "out": [],
        "explain": {
          "hu": "A `CONCURRENTLY` frissítéshez kötelező egy egyedi index a materializált nézeten.",
          "en": "A unique index is mandatory to enable non-blocking concurrent refreshes.",
          "zh": "并发刷新物化视图的前提是必须先建立唯一索引。"
        }
      },
      {
        "line": 9,
        "state": [
          {
            "k": "refresh",
            "v": "non-blocking"
          }
        ],
        "out": [
          "REFRESH MATERIALIZED VIEW"
        ],
        "explain": {
          "hu": "A felhasználók és ágensek megszakítás nélkül olvashatják a nézetet frissítés közben is.",
          "en": "Dashboards and agents continue reading with zero downtime during the refresh.",
          "zh": "刷新期间仪表盘和智能体可持续读取，零中断。"
        }
      }
    ],
    "quiz": {
      "q": {
        "hu": "Mi a feltétele a `REFRESH MATERIALIZED VIEW CONCURRENTLY` futtatásának?",
        "en": "What is required to run `REFRESH MATERIALIZED VIEW CONCURRENTLY`?",
        "zh": "运行 `REFRESH MATERIALIZED VIEW CONCURRENTLY` 的前提是什么？"
      },
      "opts": [
        {
          "hu": "Legalább egy UNIQUE index a materializált nézeten",
          "en": "At least one UNIQUE index on the materialized view",
          "zh": "物化视图上至少存在一个 UNIQUE 唯一索引"
        },
        {
          "hu": "Superuser jogosultság",
          "en": "Superuser role",
          "zh": "超级用户权限"
        },
        {
          "hu": "Üres tábla",
          "en": "Empty view",
          "zh": "视图必须为空"
        }
      ],
      "ans": 0,
      "exp": {
        "hu": "Az egyedi index alapján számolja ki a Postgres a régi és új sorok különbségét zárolás nélkül.",
        "en": "PostgreSQL uses the unique index to diff old vs new rows without taking an exclusive read lock.",
        "zh": "Postgres 依赖唯一索引对比新旧行差异，从而避免阻塞读取。"
      }
    }
  },
  {
    "id": "27-plpgsql-functions",
    "num": 27,
    "track": "production",
    "tier": "free",
    "title": {
      "hu": "PL/pgSQL függvények és biztonságos paraméterezés",
      "en": "PL/pgSQL Functions & SQL Injection Prevention",
      "zh": "PL/pgSQL 函数与防 SQL 注入"
    },
    "summary": {
      "hu": "Írj típusos szerveroldali függvényeket és használj `format('%I', ...)` azonosító-védelmet dinamikus SQL-nél.",
      "en": "Author strongly typed PL/pgSQL functions and escape dynamic identifiers safely with `format('%I', ...)`.",
      "zh": "编写强类型 PL/pgSQL 函数，并用 `format('%I', ...)` 防范动态 SQL 注入。"
    },
    "agenticNote": {
      "hu": "Soha ne engedd, hogy az LLM nyers sztring-összefűzéssel állítson össze dinamikus SQL-t — használd a `format('%I', ...)` és `USING` paramétereket!",
      "en": "Never let agents concatenate identifiers into dynamic SQL — always use `format('%I', ...)` and `EXECUTE ... USING`.",
      "zh": "绝不允许智能体直接拼接动态 SQL，务必使用 `format('%I', ...)` 和 `USING` 绑定参数。"
    },
    "code": "CREATE OR REPLACE FUNCTION get_station_avg(p_code TEXT)\nRETURNS NUMERIC\nLANGUAGE sql STABLE AS $$\n  SELECT ROUND(AVG(temp_c), 1)\n  FROM weather_readings r\n  JOIN stations s ON s.id = r.station_id\n  WHERE s.code = p_code AND r.temp_c IS NOT NULL;\n$$;",
    "steps": [
      {
        "line": 2,
        "state": [
          {
            "k": "volatility",
            "v": "STABLE"
          }
        ],
        "out": [],
        "explain": {
          "hu": "A `STABLE` jelölés segíti a tervezőt: a függvény egy lekérdezésen belül nem módosít adatot és konzisztens.",
          "en": "Marking read-only lookups `STABLE` lets the query planner optimize and inline calls.",
          "zh": "声明为 `STABLE` 告知优化器该函数无副作用且单查询内结果一致。"
        }
      },
      {
        "line": 6,
        "state": [
          {
            "k": "param_bound",
            "v": "p_code (safe)"
          }
        ],
        "out": [
          "CREATE FUNCTION"
        ],
        "explain": {
          "hu": "A paraméter kötése megakadályozza a SQL injekciót, és a `NULL` méréseket kizárja.",
          "en": "Typed parameter binding prevents SQL injection while ignoring offline `NULL` rows.",
          "zh": "强类型参数绑定彻底杜绝注入，并排除离线空值。"
        }
      }
    ],
    "quiz": {
      "q": {
        "hu": "Melyik `format()` formátumkód véd biztonságosan tábla- vagy oszlopneveket (identifiereket)?",
        "en": "Which `format()` specifier safely quotes SQL identifiers like table or column names?",
        "zh": "`format()` 中哪个占位符可安全转义表名或列名？"
      },
      "opts": [
        {
          "hu": "%I",
          "en": "%I",
          "zh": "%I"
        },
        {
          "hu": "%s",
          "en": "%s",
          "zh": "%s"
        },
        {
          "hu": "%d",
          "en": "%d",
          "zh": "%d"
        }
      ],
      "ans": 0,
      "exp": {
        "hu": "`%I` azonosítót (Identifier), `%L` literált (Literal) idéz biztonságosan; a `%s` NEM véd injekció ellen!",
        "en": "`%I` quotes identifiers and `%L` quotes literals safely; `%s` inserts raw unescaped text.",
        "zh": "`%I` 转义标识符，`%L` 转义字面量；`%s` 不做任何转义！"
      }
    }
  }
];
