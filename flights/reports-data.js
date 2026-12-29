window.REPORTS = [
 {
  "title": "Which airlines and airports warrant a winter-break booking warning?",
  "at": "2026-12-29T19:03:35.469Z",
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
