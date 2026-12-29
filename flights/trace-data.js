window.TRACE = [
 {
  "id": 1,
  "at": "2026-12-29T19:01:44.584Z",
  "type": "tool_call",
  "tool": "run_sql",
  "args": {
   "sql": "WITH f AS (\n  SELECT *, cancelled = 0 AND diverted = 0 AS done\n  FROM (SELECT DISTINCT * FROM flights)\n  WHERE flight_date BETWEEN '2025-11-26' AND '2025-11-30'\n)\nSELECT origin, name, COUNT(*) AS scheduled, SUM(done) AS completed,\n       SUM(cancelled) AS cx, SUM(diverted) AS div, \n       ROUND(100.0*SUM(cancelled)/COUNT(*),2) AS cx_pct,\n       ROUND(100.0*SUM(CASE WHEN done AND arr_delay < 15 THEN 1 ELSE 0 END)/COUNT(*),2) AS ok_pct,\n       ROUND(AVG(CASE WHEN done THEN MAX(arr_delay,0) END),2) AS mins\nFROM f JOIN airports ON origin=code\nGROUP BY origin HAVING SUM(done)>=50\nORDER BY AVG(CASE WHEN done THEN MAX(arr_delay,0) END) DESC LIMIT 10;"
  },
  "ok": true,
  "ms": 171,
  "result": {
   "rows": 10,
   "preview": [
    {
     "origin": "SBN",
     "name": "South Bend International Airport",
     "scheduled": 102,
     "completed": 81,
     "cx": 20,
     "div": 1,
     "cx_pct": 19.61,
     "ok_pct": 30.39,
     "mins": 99.91
    },
    {
     "origin": "DSM",
     "name": "Des Moines International Airport",
     "scheduled": 208,
     "completed": 161,
     "cx": 47,
     "div": 0,
     "cx_pct": 22.6,
     "ok_pct": 42.31,
     "mins": 74.39
    },
    {
     "origin": "ORD",
     "name": "Chicago O'Hare International Airport",
     "scheduled": 4492,
     "completed": 3659,
     "cx": 827,
     "div": 6,
     "cx_pct": 18.41,
     "ok_pct": 34.22,
     "mins": 69.6
    },
    {
     "origin": "MSN",
     "name": "Dane County Regional Truax Field",
     "scheduled": 174,
     "completed": 154,
     "cx": 20,
     "div": 0,
     "cx_pct": 11.49,
     "ok_pct": 51.15,
     "mins": 69.49
    },
    {
     "origin": "ATW",
     "name": "Appleton International Airport",
     "scheduled": 102,
     "completed": 92,
     "cx": 10,
     "div": 0,
     "cx_pct": 9.8,
     "ok_pct": 50,
     "mins": 61.99
    }
   ]
  }
 },
 {
  "id": 2,
  "at": "2026-12-29T19:01:52.893Z",
  "type": "tool_call",
  "tool": "run_sql",
  "args": {
   "sql": "WITH f AS (\n  SELECT *, cancelled = 0 AND diverted = 0 AS done\n  FROM (SELECT DISTINCT * FROM flights)\n  WHERE flight_date BETWEEN '2025-11-26' AND '2025-11-30'\n)\nSELECT airline_code, airline_name, COUNT(*) AS scheduled, SUM(cancelled) AS cx, \n       ROUND(100.0*SUM(cancelled)/COUNT(*),2) AS cx_pct,\n       ROUND(100.0*SUM(CASE WHEN done AND arr_delay < 15 THEN 1 ELSE 0 END)/COUNT(*),2) AS ok_pct,\n       SUM(CASE WHEN origin='ORD' OR dest='ORD' THEN cancelled ELSE 0 END) AS at_ord,\n       SUM(CASE WHEN flight_date >= '2025-11-29' THEN cancelled ELSE 0 END) AS wknd,\n       SUM(CASE WHEN cancellation_reason = 'Weather' THEN 1 ELSE 0 END) AS weather\nFROM f JOIN airlines USING (airline_code)\nGROUP BY airline_code HAVING COUNT(*)>=1000\nORDER BY 1.0*SUM(cancelled)/COUNT(*) DESC;"
  },
  "ok": true,
  "ms": 216,
  "result": {
   "rows": 14,
   "preview": [
    {
     "airline_code": "MQ",
     "airline_name": "Envoy Air",
     "scheduled": 3807,
     "cx": 342,
     "cx_pct": 8.98,
     "ok_pct": 62.91,
     "at_ord": 309,
     "wknd": 326,
     "weather": 286
    },
    {
     "airline_code": "OO",
     "airline_name": "SkyWest Airlines",
     "scheduled": 10553,
     "cx": 716,
     "cx_pct": 6.78,
     "ok_pct": 66.7,
     "at_ord": 561,
     "wknd": 671,
     "weather": 709
    },
    {
     "airline_code": "B6",
     "airline_name": "JetBlue Airways",
     "scheduled": 3368,
     "cx": 180,
     "cx_pct": 5.34,
     "ok_pct": 64.25,
     "at_ord": 1,
     "wknd": 180,
     "weather": 0
    },
    {
     "airline_code": "YX",
     "airline_name": "Republic Airways",
     "scheduled": 4375,
     "cx": 221,
     "cx_pct": 5.05,
     "ok_pct": 68.46,
     "at_ord": 213,
     "wknd": 220,
     "weather": 206
    },
    {
     "airline_code": "OH",
     "airline_name": "PSA Airlines",
     "scheduled": 3060,
     "cx": 116,
     "cx_pct": 3.79,
     "ok_pct": 67.25,
     "at_ord": 44,
     "wknd": 99,
     "weather": 100
    }
   ]
  }
 },
 {
  "id": 3,
  "at": "2026-12-29T19:02:02.473Z",
  "type": "tool_call",
  "tool": "run_sql",
  "args": {
   "sql": "WITH f AS (\n  SELECT *, cancelled = 0 AND diverted = 0 AS done\n  FROM (SELECT DISTINCT * FROM flights)\n  WHERE flight_date BETWEEN '2025-11-26' AND '2025-11-30'\n)\nSELECT flight_date, COUNT(*) AS scheduled, SUM(cancelled) AS cx, \n       ROUND(100.0*SUM(cancelled)/COUNT(*),2) AS cx_pct,\n       ROUND(100.0*SUM(CASE WHEN done AND arr_delay < 15 THEN 1 ELSE 0 END)/COUNT(*),2) AS ok_pct,\n       SUM(CASE WHEN origin='ORD' OR dest='ORD' THEN cancelled ELSE 0 END) AS at_ord,\n       SUM(CASE WHEN origin='ORD' THEN cancelled ELSE 0 END) AS from_ord,\n       SUM(CASE WHEN origin='ORD' THEN 1 ELSE 0 END) AS from_ord_sched,\n       SUM(CASE WHEN cancellation_reason = 'Weather' THEN 1 ELSE 0 END) AS weather\nFROM f GROUP BY flight_date;"
  },
  "ok": true,
  "ms": 173,
  "result": {
   "rows": 5,
   "preview": [
    {
     "flight_date": "2025-11-26",
     "scheduled": 20783,
     "cx": 62,
     "cx_pct": 0.3,
     "ok_pct": 77.55,
     "at_ord": 39,
     "from_ord": 19,
     "from_ord_sched": 1021,
     "weather": 49
    },
    {
     "flight_date": "2025-11-27",
     "scheduled": 11001,
     "cx": 16,
     "cx_pct": 0.15,
     "ok_pct": 92.31,
     "at_ord": 4,
     "from_ord": 2,
     "from_ord_sched": 511,
     "weather": 8
    },
    {
     "flight_date": "2025-11-28",
     "scheduled": 18380,
     "cx": 63,
     "cx_pct": 0.34,
     "ok_pct": 84.05,
     "at_ord": 8,
     "from_ord": 6,
     "from_ord_sched": 893,
     "weather": 35
    },
    {
     "flight_date": "2025-11-29",
     "scheduled": 20216,
     "cx": 1693,
     "cx_pct": 8.37,
     "ok_pct": 61.11,
     "at_ord": 1128,
     "from_ord": 574,
     "from_ord_sched": 968,
     "weather": 1602
    },
    {
     "flight_date": "2025-11-30",
     "scheduled": 21576,
     "cx": 831,
     "cx_pct": 3.85,
     "ok_pct": 50.95,
     "at_ord": 457,
     "from_ord": 226,
     "from_ord_sched": 1099,
     "weather": 504
    }
   ]
  }
 },
 {
  "id": 4,
  "at": "2026-12-29T19:02:02.560Z",
  "type": "tool_call",
  "tool": "run_sql",
  "args": {
   "sql": "SELECT airline_code, cancellation_reason, COUNT(*) AS cancellations\nFROM (SELECT DISTINCT * FROM flights)\nWHERE flight_date BETWEEN '2025-11-26' AND '2025-11-30' AND cancelled=1 AND airline_code IN ('MQ','OO','B6')\nGROUP BY airline_code, cancellation_reason;"
  },
  "ok": true,
  "ms": 19,
  "result": {
   "rows": 6,
   "preview": [
    {
     "airline_code": "B6",
     "cancellation_reason": "Carrier",
     "cancellations": 180
    },
    {
     "airline_code": "MQ",
     "cancellation_reason": "National Air System",
     "cancellations": 56
    },
    {
     "airline_code": "MQ",
     "cancellation_reason": "Weather",
     "cancellations": 286
    },
    {
     "airline_code": "OO",
     "cancellation_reason": "Carrier",
     "cancellations": 1
    },
    {
     "airline_code": "OO",
     "cancellation_reason": "National Air System",
     "cancellations": 6
    }
   ]
  }
 },
 {
  "id": 5,
  "at": "2026-12-29T19:02:16.659Z",
  "type": "tool_call",
  "tool": "run_sql",
  "args": {
   "sql": "WITH f AS (\n  SELECT *, cancelled = 0 AND diverted = 0 AS done\n  FROM (SELECT DISTINCT * FROM flights)\n  WHERE flight_date BETWEEN '2025-11-26' AND '2025-11-30'\n), groupset AS (\n  SELECT 'US' AS scope, * FROM f\n  UNION ALL SELECT flight_date, * FROM f\n  UNION ALL SELECT 'ORD ' || flight_date, * FROM f WHERE origin = 'ORD'\n)\nSELECT scope, COUNT(*) AS scheduled, SUM(done) AS completed,\n  SUM(cancelled) AS cx, SUM(diverted) AS diverted_n,\n  ROUND(100.0 * SUM(cancelled) / COUNT(*), 2) AS cx_pct,\n  SUM(CASE WHEN done AND arr_delay < 15 THEN 1 ELSE 0 END) AS timely,\n  ROUND(100.0 * SUM(CASE WHEN done AND arr_delay < 15\n    THEN 1 ELSE 0 END) / COUNT(*), 2) AS on_time_pct,\n  ROUND(AVG(CASE WHEN done THEN MAX(arr_delay,0) END), 2) AS mins_late,\n  SUM(CASE WHEN cancellation_reason = 'Weather' THEN cancelled ELSE 0 END) AS weather,\n  SUM(CASE WHEN flight_date >= '2025-11-29' THEN cancelled ELSE 0 END) AS weekend_cx,\n  ROUND(100.0 * SUM(CASE WHEN flight_date >= '2025-11-29'\n    THEN cancelled ELSE 0 END) / NULLIF(SUM(cancelled),0), 2) AS weekend_cx_pct\nFROM groupset GROUP BY scope;"
  },
  "ok": true,
  "ms": 396,
  "result": {
   "rows": 11,
   "preview": [
    {
     "scope": "2025-11-26",
     "scheduled": 20783,
     "completed": 20683,
     "cx": 62,
     "diverted_n": 38,
     "cx_pct": 0.3,
     "timely": 16118,
     "on_time_pct": 77.55,
     "mins_late": 16.66,
     "weather": 49,
     "weekend_cx": 0,
     "weekend_cx_pct": 0
    },
    {
     "scope": "2025-11-27",
     "scheduled": 11001,
     "completed": 10973,
     "cx": 16,
     "diverted_n": 12,
     "cx_pct": 0.15,
     "timely": 10155,
     "on_time_pct": 92.31,
     "mins_late": 5.64,
     "weather": 8,
     "weekend_cx": 0,
     "weekend_cx_pct": 0
    },
    {
     "scope": "2025-11-28",
     "scheduled": 18380,
     "completed": 18294,
     "cx": 63,
     "diverted_n": 23,
     "cx_pct": 0.34,
     "timely": 15448,
     "on_time_pct": 84.05,
     "mins_late": 12.15,
     "weather": 35,
     "weekend_cx": 0,
     "weekend_cx_pct": 0
    },
    {
     "scope": "2025-11-29",
     "scheduled": 20216,
     "completed": 18454,
     "cx": 1693,
     "diverted_n": 69,
     "cx_pct": 8.37,
     "timely": 12354,
     "on_time_pct": 61.11,
     "mins_late": 31.11,
     "weather": 1602,
     "weekend_cx": 1693,
     "weekend_cx_pct": 100
    },
    {
     "scope": "2025-11-30",
     "scheduled": 21576,
     "completed": 20700,
     "cx": 831,
     "diverted_n": 45,
     "cx_pct": 3.85,
     "timely": 10994,
     "on_time_pct": 50.95,
     "mins_late": 41.41,
     "weather": 504,
     "weekend_cx": 831,
     "weekend_cx_pct": 100
    }
   ]
  }
 },
 {
  "id": 6,
  "at": "2026-12-29T19:02:28.753Z",
  "type": "tool_call",
  "tool": "run_sql",
  "args": {
   "sql": "WITH f AS (\n  SELECT *, cancelled = 0 AND diverted = 0 AS done\n  FROM (SELECT DISTINCT * FROM flights)\n  WHERE flight_date BETWEEN '2025-11-26' AND '2025-11-30'\n)\nSELECT airline_name, COUNT(*) AS scheduled, SUM(cancelled) AS cx,\n  ROUND(100.0 * SUM(cancelled) / COUNT(*), 2) AS cx_pct,\n  ROUND(100.0 * SUM(CASE WHEN done AND arr_delay < 15\n    THEN 1 ELSE 0 END) / COUNT(*), 2) AS on_time_pct,\n  SUM(CASE WHEN origin = 'ORD' OR dest = 'ORD'\n    THEN cancelled ELSE 0 END) AS ord_cx,\n  SUM(CASE WHEN cancellation_reason = 'Carrier'\n    THEN cancelled ELSE 0 END) AS carrier_cx\nFROM f JOIN airlines USING (airline_code)\nGROUP BY airline_code HAVING COUNT(*) >= 1000\nORDER BY 1.0 * SUM(cancelled) / COUNT(*) DESC;"
  },
  "ok": true,
  "ms": 125,
  "result": {
   "rows": 14,
   "preview": [
    {
     "airline_name": "Envoy Air",
     "scheduled": 3807,
     "cx": 342,
     "cx_pct": 8.98,
     "on_time_pct": 62.91,
     "ord_cx": 309,
     "carrier_cx": 0
    },
    {
     "airline_name": "SkyWest Airlines",
     "scheduled": 10553,
     "cx": 716,
     "cx_pct": 6.78,
     "on_time_pct": 66.7,
     "ord_cx": 561,
     "carrier_cx": 1
    },
    {
     "airline_name": "JetBlue Airways",
     "scheduled": 3368,
     "cx": 180,
     "cx_pct": 5.34,
     "on_time_pct": 64.25,
     "ord_cx": 1,
     "carrier_cx": 180
    },
    {
     "airline_name": "Republic Airways",
     "scheduled": 4375,
     "cx": 221,
     "cx_pct": 5.05,
     "on_time_pct": 68.46,
     "ord_cx": 213,
     "carrier_cx": 0
    },
    {
     "airline_name": "PSA Airlines",
     "scheduled": 3060,
     "cx": 116,
     "cx_pct": 3.79,
     "on_time_pct": 67.25,
     "ord_cx": 44,
     "carrier_cx": 4
    }
   ]
  }
 },
 {
  "id": 7,
  "at": "2026-12-29T19:02:28.923Z",
  "type": "tool_call",
  "tool": "run_sql",
  "args": {
   "sql": "WITH f AS (\n  SELECT *, cancelled = 0 AND diverted = 0 AS done\n  FROM (SELECT DISTINCT * FROM flights)\n  WHERE flight_date BETWEEN '2025-11-26' AND '2025-11-30'\n), airports_ranked AS (\n  SELECT origin, COUNT(*) AS scheduled, SUM(done) AS completed,\n    SUM(cancelled) AS cx, ROUND(100.0 * SUM(cancelled) / COUNT(*), 2) AS cx_pct,\n    ROUND(100.0 * SUM(CASE WHEN done AND arr_delay < 15\n      THEN 1 ELSE 0 END) / COUNT(*), 2) AS on_time_pct,\n    AVG(CASE WHEN done THEN MAX(arr_delay,0) END) AS mins_late,\n    RANK() OVER (ORDER BY AVG(CASE WHEN done\n      THEN MAX(arr_delay,0) END) DESC) AS position\n  FROM f GROUP BY origin HAVING SUM(done) >= 50\n)\nSELECT origin, name, scheduled, completed, cx, cx_pct, on_time_pct,\n  ROUND(mins_late, 2) AS mean_minutes\nFROM airports_ranked JOIN airports ON origin = code\nWHERE position <= 3 ORDER BY position;"
  },
  "ok": true,
  "ms": 125,
  "result": {
   "rows": 3,
   "preview": [
    {
     "origin": "SBN",
     "name": "South Bend International Airport",
     "scheduled": 102,
     "completed": 81,
     "cx": 20,
     "cx_pct": 19.61,
     "on_time_pct": 30.39,
     "mean_minutes": 99.91
    },
    {
     "origin": "DSM",
     "name": "Des Moines International Airport",
     "scheduled": 208,
     "completed": 161,
     "cx": 47,
     "cx_pct": 22.6,
     "on_time_pct": 42.31,
     "mean_minutes": 74.39
    },
    {
     "origin": "ORD",
     "name": "Chicago O'Hare International Airport",
     "scheduled": 4492,
     "completed": 3659,
     "cx": 827,
     "cx_pct": 18.41,
     "on_time_pct": 34.22,
     "mean_minutes": 69.6
    }
   ]
  }
 },
 {
  "id": 8,
  "at": "2026-12-29T19:02:40.293Z",
  "type": "tool_call",
  "tool": "run_sql",
  "args": {
   "sql": "WITH f AS (\n  SELECT *, cancelled = 0 AND diverted = 0 AS done\n  FROM (SELECT DISTINCT * FROM flights)\n  WHERE flight_date BETWEEN '2025-11-26' AND '2025-11-30'\n)\nSELECT airline_name, COUNT(*) AS scheduled, SUM(cancelled) AS cx,\n  ROUND(100.0 * SUM(cancelled) / COUNT(*), 2) AS cx_pct,\n  ROUND(100.0 * SUM(CASE WHEN done AND arr_delay < 15\n    THEN 1 ELSE 0 END) / COUNT(*), 2) AS on_time_pct,\n  SUM(CASE WHEN cancellation_reason = 'Carrier'\n    THEN cancelled ELSE 0 END) AS carrier_cx,\n  COUNT(*) FILTER (WHERE origin <> 'ORD' AND dest <> 'ORD') AS other_n,\n  SUM(cancelled) FILTER (WHERE origin <> 'ORD' AND dest <> 'ORD') AS other_cx,\n  ROUND(100.0 * SUM(cancelled) FILTER (WHERE origin <> 'ORD' AND dest <> 'ORD')\n    / NULLIF(COUNT(*) FILTER (WHERE origin <> 'ORD' AND dest <> 'ORD'),0),2) AS other_pct\nFROM f JOIN airlines USING (airline_code)\nGROUP BY airline_code HAVING COUNT(*) >= 1000\nORDER BY 1.0 * SUM(cancelled) / COUNT(*) DESC;"
  },
  "ok": true,
  "ms": 141,
  "result": {
   "rows": 14,
   "preview": [
    {
     "airline_name": "Envoy Air",
     "scheduled": 3807,
     "cx": 342,
     "cx_pct": 8.98,
     "on_time_pct": 62.91,
     "carrier_cx": 0,
     "other_n": 2475,
     "other_cx": 33,
     "other_pct": 1.33
    },
    {
     "airline_name": "SkyWest Airlines",
     "scheduled": 10553,
     "cx": 716,
     "cx_pct": 6.78,
     "on_time_pct": 66.7,
     "carrier_cx": 1,
     "other_n": 8613,
     "other_cx": 155,
     "other_pct": 1.8
    },
    {
     "airline_name": "JetBlue Airways",
     "scheduled": 3368,
     "cx": 180,
     "cx_pct": 5.34,
     "on_time_pct": 64.25,
     "carrier_cx": 180,
     "other_n": 3340,
     "other_cx": 179,
     "other_pct": 5.36
    },
    {
     "airline_name": "Republic Airways",
     "scheduled": 4375,
     "cx": 221,
     "cx_pct": 5.05,
     "on_time_pct": 68.46,
     "carrier_cx": 0,
     "other_n": 3374,
     "other_cx": 8,
     "other_pct": 0.24
    },
    {
     "airline_name": "PSA Airlines",
     "scheduled": 3060,
     "cx": 116,
     "cx_pct": 3.79,
     "on_time_pct": 67.25,
     "carrier_cx": 4,
     "other_n": 2944,
     "other_cx": 72,
     "other_pct": 2.45
    }
   ]
  }
 },
 {
  "id": 9,
  "at": "2026-12-29T19:03:00.772Z",
  "type": "tool_call",
  "tool": "run_sql",
  "args": {
   "sql": "WITH f AS (\n  SELECT *, cancelled = 0 AND diverted = 0 AS done,\n    origin <> 'ORD' AND dest <> 'ORD' AS outside_ord\n  FROM (SELECT DISTINCT * FROM flights)\n  WHERE flight_date BETWEEN '2025-11-26' AND '2025-11-30'\n), samples AS (\n  SELECT 'US' AS sample, * FROM f\n  UNION ALL SELECT 'ORD ' || flight_date, * FROM f WHERE origin = 'ORD'\n  UNION ALL SELECT airline_name, f.* FROM f JOIN airlines USING (airline_code)\n), counts AS (\n  SELECT sample, COUNT(*) AS n, SUM(cancelled) AS cx, SUM(done) AS completed,\n    SUM(CASE WHEN done AND arr_delay < 15 THEN 1 ELSE 0 END) AS timely,\n    SUM(cancelled) FILTER (WHERE flight_date >= '2025-11-29') AS weekend,\n    SUM(cancelled) FILTER (WHERE cancellation_reason = 'Weather') AS weather,\n    SUM(cancelled) FILTER (WHERE cancellation_reason = 'Carrier') AS carrier,\n    SUM(outside_ord) AS other_n, SUM(cancelled * outside_ord) AS other_cx\n  FROM samples GROUP BY sample\n  HAVING COUNT(*) >= 1000 OR sample LIKE 'ORD %'\n)\nSELECT *, ROUND(100.0 * timely / n, 2) AS on_time_pct,\n  ROUND(100.0 * cx / n, 2) AS cx_pct,\n  ROUND(100.0 * weekend / NULLIF(cx,0), 2) AS weekend_share,\n  ROUND(100.0 * other_cx / NULLIF(other_n,0), 2) AS other_pct\nFROM counts ORDER BY 1.0 * timely / n;"
  },
  "ok": true,
  "ms": 304,
  "result": {
   "rows": 20,
   "preview": [
    {
     "sample": "ORD 2025-11-29",
     "n": 968,
     "cx": 574,
     "completed": 392,
     "timely": 16,
     "weekend": 574,
     "weather": 564,
     "carrier": 4,
     "other_n": 0,
     "other_cx": 0,
     "on_time_pct": 1.65,
     "cx_pct": 59.3,
     "weekend_share": 100,
     "other_pct": null
    },
    {
     "sample": "ORD 2025-11-30",
     "n": 1099,
     "cx": 226,
     "completed": 871,
     "timely": 57,
     "weekend": 226,
     "weather": 179,
     "carrier": 6,
     "other_n": 0,
     "other_cx": 0,
     "on_time_pct": 5.19,
     "cx_pct": 20.56,
     "weekend_share": 100,
     "other_pct": null
    },
    {
     "sample": "ORD 2025-11-26",
     "n": 1021,
     "cx": 19,
     "completed": 1001,
     "timely": 282,
     "weekend": null,
     "weather": 17,
     "carrier": null,
     "other_n": 0,
     "other_cx": 0,
     "on_time_pct": 27.62,
     "cx_pct": 1.86,
     "weekend_share": null,
     "other_pct": null
    },
    {
     "sample": "Envoy Air",
     "n": 3807,
     "cx": 342,
     "completed": 3459,
     "timely": 2395,
     "weekend": 326,
     "weather": 286,
     "carrier": null,
     "other_n": 2475,
     "other_cx": 33,
     "on_time_pct": 62.91,
     "cx_pct": 8.98,
     "weekend_share": 95.32,
     "other_pct": 1.33
    },
    {
     "sample": "JetBlue Airways",
     "n": 3368,
     "cx": 180,
     "completed": 3182,
     "timely": 2164,
     "weekend": 180,
     "weather": null,
     "carrier": 180,
     "other_n": 3340,
     "other_cx": 179,
     "on_time_pct": 64.25,
     "cx_pct": 5.34,
     "weekend_share": 100,
     "other_pct": 5.36
    }
   ]
  }
 },
 {
  "id": 10,
  "at": "2026-12-29T19:03:16.965Z",
  "type": "tool_call",
  "tool": "run_sql",
  "args": {
   "sql": "WITH f AS (\n  SELECT *, cancelled = 0 AND diverted = 0 AS done,\n    origin <> 'ORD' AND dest <> 'ORD' AS outside_ord\n  FROM (SELECT DISTINCT * FROM flights)\n  WHERE flight_date BETWEEN '2025-11-26' AND '2025-11-30'\n), samples AS (\n  SELECT 'US' AS sample, * FROM f\n  UNION ALL SELECT 'ORD ' || flight_date, * FROM f WHERE origin = 'ORD'\n  UNION ALL SELECT airline_name, f.* FROM f JOIN airlines USING (airline_code)\n), counts AS (\n  SELECT sample, COUNT(*) AS n, SUM(cancelled) AS cx,\n    SUM(CASE WHEN done AND arr_delay < 15 THEN 1 ELSE 0 END) AS timely,\n    SUM(cancelled * (flight_date >= '2025-11-29')) AS weekend,\n    COUNT(*) FILTER (WHERE cancelled AND cancellation_reason = 'Weather') AS weather,\n    COUNT(*) FILTER (WHERE cancelled AND cancellation_reason = 'Carrier') AS carrier,\n    SUM(outside_ord) AS other_n, SUM(cancelled * outside_ord) AS other_cx\n  FROM samples GROUP BY sample\n  HAVING COUNT(*) >= 1000 OR sample LIKE 'ORD %'\n)\nSELECT *, ROUND(100.0 * timely / n, 2) AS on_time_pct,\n  ROUND(100.0 * cx / n, 2) AS cx_pct,\n  ROUND(100.0 * weekend / NULLIF(cx,0), 2) AS weekend_share,\n  ROUND(100.0 * other_cx / NULLIF(other_n,0), 2) AS other_pct\nFROM counts ORDER BY 1.0 * timely / n;"
  },
  "ok": true,
  "ms": 301,
  "result": {
   "rows": 20,
   "preview": [
    {
     "sample": "ORD 2025-11-29",
     "n": 968,
     "cx": 574,
     "timely": 16,
     "weekend": 574,
     "weather": 564,
     "carrier": 4,
     "other_n": 0,
     "other_cx": 0,
     "on_time_pct": 1.65,
     "cx_pct": 59.3,
     "weekend_share": 100,
     "other_pct": null
    },
    {
     "sample": "ORD 2025-11-30",
     "n": 1099,
     "cx": 226,
     "timely": 57,
     "weekend": 226,
     "weather": 179,
     "carrier": 6,
     "other_n": 0,
     "other_cx": 0,
     "on_time_pct": 5.19,
     "cx_pct": 20.56,
     "weekend_share": 100,
     "other_pct": null
    },
    {
     "sample": "ORD 2025-11-26",
     "n": 1021,
     "cx": 19,
     "timely": 282,
     "weekend": 0,
     "weather": 17,
     "carrier": 0,
     "other_n": 0,
     "other_cx": 0,
     "on_time_pct": 27.62,
     "cx_pct": 1.86,
     "weekend_share": 0,
     "other_pct": null
    },
    {
     "sample": "Envoy Air",
     "n": 3807,
     "cx": 342,
     "timely": 2395,
     "weekend": 326,
     "weather": 286,
     "carrier": 0,
     "other_n": 2475,
     "other_cx": 33,
     "on_time_pct": 62.91,
     "cx_pct": 8.98,
     "weekend_share": 95.32,
     "other_pct": 1.33
    },
    {
     "sample": "JetBlue Airways",
     "n": 3368,
     "cx": 180,
     "timely": 2164,
     "weekend": 180,
     "weather": 0,
     "carrier": 180,
     "other_n": 3340,
     "other_cx": 179,
     "on_time_pct": 64.25,
     "cx_pct": 5.34,
     "weekend_share": 100,
     "other_pct": 5.36
    }
   ]
  }
 },
 {
  "id": 11,
  "at": "2026-12-29T19:03:17.127Z",
  "type": "tool_call",
  "tool": "run_sql",
  "args": {
   "sql": "WITH f AS (\n  SELECT *, cancelled = 0 AND diverted = 0 AS done\n  FROM (SELECT DISTINCT * FROM flights)\n  WHERE flight_date BETWEEN '2025-11-26' AND '2025-11-30'\n), origins AS (\n  SELECT origin, COUNT(*) AS n, SUM(done) AS completed, SUM(cancelled) AS cx,\n    AVG(CASE WHEN done THEN MAX(arr_delay,0) END) AS lateness\n  FROM f GROUP BY origin HAVING SUM(done) >= 50\n), ranked AS (\n  SELECT *, RANK() OVER (ORDER BY lateness DESC) AS position FROM origins\n)\nSELECT origin, name, n, completed, cx, ROUND(100.0 * cx / n, 2) AS cx_pct,\n  ROUND(lateness, 2) AS mean_minutes\nFROM ranked JOIN airports ON origin = code\nWHERE position <= 3 ORDER BY position;"
  },
  "ok": true,
  "ms": 118,
  "result": {
   "rows": 3,
   "preview": [
    {
     "origin": "SBN",
     "name": "South Bend International Airport",
     "n": 102,
     "completed": 81,
     "cx": 20,
     "cx_pct": 19.61,
     "mean_minutes": 99.91
    },
    {
     "origin": "DSM",
     "name": "Des Moines International Airport",
     "n": 208,
     "completed": 161,
     "cx": 47,
     "cx_pct": 22.6,
     "mean_minutes": 74.39
    },
    {
     "origin": "ORD",
     "name": "Chicago O'Hare International Airport",
     "n": 4492,
     "completed": 3659,
     "cx": 827,
     "cx_pct": 18.41,
     "mean_minutes": 69.6
    }
   ]
  }
 },
 {
  "id": 12,
  "at": "2026-12-29T19:03:35.469Z",
  "type": "report",
  "tool": "save_report",
  "ok": true,
  "title": "Which airlines and airports warrant a winter-break booking warning?",
  "body": "**Use temporary alerts when a student's itinerary overlaps an active disruption.** Five days at Thanksgiving cannot establish which airlines or airports will be unreliable over winter break. Keep permanent warnings off the booking screen.\n\nIf an airport advisory applies, show it beside the fare. Offer a nonstop option, a longer connection or an earlier flight with a later backup. Check whether the same patterns recur on comparable routes across several winters before adding standing warnings.\n\n## Why timing matters\n\nFrom November 26–30, 2025, **65,069 of 91,956 U.S. domestic flights arrived on time (70.76%)**. Airlines cancelled 2,665 flights (2.90%). Of those cancellations, 2,524 (94.71%) fell on November 29–30.\n\n**Chicago O’Hare (ORD)** shows how quickly conditions changed. Airlines cancelled 6 of 893 departures (0.67%) on Friday and 574 of 968 (59.30%) on Saturday. They attributed 564 of Saturday’s cancellations to weather.\n\n## Which airlines merit a closer look?\n\nRemoving flights to or from O’Hare changes the picture. The remaining flights serve different routes, so this comparison cannot isolate an airline’s effect.\n\n- **Envoy Air** had the highest cancellation rate at 342 of 3,807 (8.98%). Away from ORD it was 33 of 2,475 (1.33%).\n- **SkyWest Airlines** cancelled 716 of 10,553 (6.78%). Away from ORD it was 155 of 8,613 (1.80%).\n- **JetBlue Airways** cancelled 180 of 3,368 (5.34%). All 180 carried the airline-related “Carrier” code. Away from ORD the rate was similar at 179 of 3,340 (5.36%).\n\n## Where completed trips arrived latest\n\nFlights departing **South Bend (SBN)** averaged 99.91 minutes late across 81 completions. **Des Moines (DSM)** averaged 74.39 across 161 and **O’Hare** 69.60 across 3,659. O’Hare also had 827 cancellations among 4,492 departures (18.41%). The smaller airports’ averages reflect relatively few trips.\n\n## How to read the figures\n\nThe U.S. DOT sample excludes exact duplicate rows. On-time flights completed without diversion and arrived less than 15 minutes late. All scheduled flights count in the denominator, including cancellations and diversions. Mean lateness includes only completed flights and counts early arrivals as zero minutes. Comparisons require 1,000 scheduled flights per airline and 50 completed flights per departure airport.\n\n## SQL for the chart, cancellations and daily comparison\n\n```sql\nWITH f AS (\n  SELECT *, cancelled = 0 AND diverted = 0 AS done,\n    origin <> 'ORD' AND dest <> 'ORD' AS outside_ord\n  FROM (SELECT DISTINCT * FROM flights)\n  WHERE flight_date BETWEEN '2025-11-26' AND '2025-11-30'\n), samples AS (\n  SELECT 'US' AS sample, * FROM f\n  UNION ALL SELECT 'ORD ' || flight_date, * FROM f WHERE origin = 'ORD'\n  UNION ALL SELECT airline_name, f.* FROM f JOIN airlines USING (airline_code)\n), counts AS (\n  SELECT sample, COUNT(*) AS n, SUM(cancelled) AS cx,\n    SUM(CASE WHEN done AND arr_delay < 15 THEN 1 ELSE 0 END) AS timely,\n    SUM(cancelled * (flight_date >= '2025-11-29')) AS weekend,\n    COUNT(*) FILTER (WHERE cancelled AND cancellation_reason = 'Weather') AS weather,\n    COUNT(*) FILTER (WHERE cancelled AND cancellation_reason = 'Carrier') AS carrier,\n    SUM(outside_ord) AS other_n, SUM(cancelled * outside_ord) AS other_cx\n  FROM samples GROUP BY sample\n  HAVING COUNT(*) >= 1000 OR sample LIKE 'ORD %'\n)\nSELECT *, ROUND(100.0 * timely / n, 2) AS on_time_pct,\n  ROUND(100.0 * cx / n, 2) AS cx_pct,\n  ROUND(100.0 * weekend / NULLIF(cx,0), 2) AS weekend_share,\n  ROUND(100.0 * other_cx / NULLIF(other_n,0), 2) AS other_pct\nFROM counts ORDER BY 1.0 * timely / n;\n```\n\n## SQL for departure airports\n\n```sql\nWITH f AS (\n  SELECT *, cancelled = 0 AND diverted = 0 AS done\n  FROM (SELECT DISTINCT * FROM flights)\n  WHERE flight_date BETWEEN '2025-11-26' AND '2025-11-30'\n), origins AS (\n  SELECT origin, COUNT(*) AS n, SUM(done) AS completed, SUM(cancelled) AS cx,\n    AVG(CASE WHEN done THEN MAX(arr_delay,0) END) AS lateness\n  FROM f GROUP BY origin HAVING SUM(done) >= 50\n), ranked AS (\n  SELECT *, RANK() OVER (ORDER BY lateness DESC) AS position FROM origins\n)\nSELECT origin, name, n, completed, cx, ROUND(100.0 * cx / n, 2) AS cx_pct,\n  ROUND(lateness, 2) AS mean_minutes\nFROM ranked JOIN airports ON origin = code\nWHERE position <= 3 ORDER BY position;\n```\n",
  "chart": {
   "title": "On-time rate by airline · Nov 26–30, 2025",
   "unit": "%",
   "labels": [
    "Envoy Air",
    "JetBlue",
    "Allegiant Air",
    "American",
    "SkyWest",
    "PSA",
    "Republic",
    "Spirit",
    "United",
    "Frontier",
    "Southwest",
    "Hawaiian",
    "Delta",
    "Alaska"
   ],
   "values": [
    62.91,
    64.25,
    65.27,
    66.38,
    66.7,
    67.25,
    68.46,
    69.74,
    70.14,
    71.51,
    73.39,
    77.29,
    78.57,
    79.57
   ]
  }
 }
];
