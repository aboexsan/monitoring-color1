// ============================================================
//  core.js — logika API Monitoring Color (Vercel serverless)
//  Semua data & session tersimpan di Upstash Redis (REST, gratis)
// ============================================================
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const L = require('../logic.js');

const UP_URL = (process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL || process.env.REDIS_REST_URL || '').trim().replace(/\/$/, '');
const UP_TOK = (process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN || process.env.REDIS_REST_TOKEN || '').trim();
const upOn = () => !!(UP_URL && UP_TOK);
// Data contoh (15 record: 5 unit × 3 tanggal, W09, OK & NG) — EMBEDDED agar selalu ikut bundle
const DEMO_DATA = [
 {
  "id": "demo-v2-u1-1",
  "tanggal": "2026-08-25",
  "shift": "DAY",
  "unitId": "u1",
  "kode": "W09",
  "noBody": "S-240901",
  "rows": {
   "FENDER LH": {
    "dL": [
     0.29,
     0.24,
     0.34
    ],
    "da": [
     0.08,
     0.13,
     0.07
    ],
    "db": [
     0.1,
     0.13,
     0.08
    ],
    "dE": [
     0.25,
     0.29,
     0.24
    ]
   },
   "FR BUMPER LH": {
    "dL": [
     0.18,
     0.25,
     0.22
    ],
    "da": [
     0.04,
     0.08,
     0.03
    ],
    "db": [
     0.07,
     0.1,
     0.06
    ],
    "dE": [
     0.17,
     0.22,
     0.18
    ]
   },
   "FENDER RH": {
    "dL": [
     0.42,
     0.38,
     0.46
    ],
    "da": [
     0.17,
     0.15,
     0.21
    ],
    "db": [
     0.15,
     0.17,
     0.13
    ],
    "dE": [
     0.35,
     0.32,
     0.38
    ]
   },
   "FR BUMPER RH": {
    "dL": [
     -0.34,
     -0.29,
     -0.42
    ],
    "da": [
     -0.04,
     0.02,
     0.05
    ],
    "db": [
     -0.1,
     0.04,
     0.08
    ],
    "dE": [
     0.25,
     0.24,
     0.29
    ]
   },
   "QUARTER LH": {
    "dL": [
     0.21,
     0.25,
     0.24
    ],
    "da": [
     0.07,
     0.1,
     0.08
    ],
    "db": [
     0.13,
     0.17,
     0.12
    ],
    "dE": [
     0.29,
     0.34,
     0.27
    ]
   },
   "QUARTER RH": {
    "dL": [
     -0.25,
     -0.21,
     -0.34
    ],
    "da": [
     0.04,
     0.07,
     0.03
    ],
    "db": [
     -0.08,
     -0.04,
     0.07
    ],
    "dE": [
     0.21,
     0.25,
     0.23
    ]
   },
   "RR BUMPER LH": {
    "dL": [
     0.5,
     0.46,
     0.55
    ],
    "da": [
     0.15,
     0.18,
     0.13
    ],
    "db": [
     0.17,
     0.21,
     0.15
    ],
    "dE": [
     0.46,
     0.42,
     0.49
    ]
   },
   "RR BUMPER RH": {
    "dL": [
     0.35,
     0.32,
     0.42
    ],
    "da": [
     0.08,
     0.12,
     0.08
    ],
    "db": [
     0.1,
     0.13,
     0.09
    ],
    "dE": [
     0.29,
     0.25,
     0.32
    ]
   }
  },
  "maxDE": 0.49,
  "ng": 0
 },
 {
  "id": "demo-v2-u1-2",
  "tanggal": "2026-08-26",
  "shift": "NIGHT",
  "unitId": "u1",
  "kode": "W09",
  "noBody": "S-240902",
  "rows": {
   "FENDER LH": {
    "dL": [
     0.31,
     0.25,
     0.35
    ],
    "da": [
     0.09,
     0.13,
     0.07
    ],
    "db": [
     0.11,
     0.13,
     0.09
    ],
    "dE": [
     0.26,
     0.3,
     0.25
    ]
   },
   "FR BUMPER LH": {
    "dL": [
     0.19,
     0.26,
     0.23
    ],
    "da": [
     0.04,
     0.08,
     0.04
    ],
    "db": [
     0.07,
     0.11,
     0.06
    ],
    "dE": [
     0.18,
     0.23,
     0.19
    ]
   },
   "FENDER RH": {
    "dL": [
     0.44,
     0.4,
     0.48
    ],
    "da": [
     0.18,
     0.16,
     0.22
    ],
    "db": [
     0.16,
     0.18,
     0.14
    ],
    "dE": [
     0.37,
     0.33,
     0.4
    ]
   },
   "FR BUMPER RH": {
    "dL": [
     -0.35,
     -0.31,
     -0.44
    ],
    "da": [
     -0.04,
     0.02,
     0.05
    ],
    "db": [
     -0.11,
     0.04,
     0.09
    ],
    "dE": [
     0.26,
     0.25,
     0.31
    ]
   },
   "QUARTER LH": {
    "dL": [
     0.22,
     0.26,
     0.25
    ],
    "da": [
     0.07,
     0.11,
     0.09
    ],
    "db": [
     0.13,
     0.18,
     0.12
    ],
    "dE": [
     0.31,
     0.35,
     0.28
    ]
   },
   "QUARTER RH": {
    "dL": [
     -0.26,
     -0.22,
     -0.35
    ],
    "da": [
     0.04,
     0.07,
     0.03
    ],
    "db": [
     -0.09,
     -0.04,
     0.07
    ],
    "dE": [
     0.22,
     0.26,
     0.24
    ]
   },
   "RR BUMPER LH": {
    "dL": [
     0.53,
     0.48,
     0.57
    ],
    "da": [
     0.16,
     0.19,
     0.13
    ],
    "db": [
     0.18,
     0.22,
     0.16
    ],
    "dE": [
     0.48,
     0.44,
     0.51
    ]
   },
   "RR BUMPER RH": {
    "dL": [
     0.37,
     0.33,
     0.44
    ],
    "da": [
     0.09,
     0.12,
     0.08
    ],
    "db": [
     0.11,
     0.14,
     0.1
    ],
    "dE": [
     0.3,
     0.26,
     0.33
    ]
   }
  },
  "maxDE": 0.51,
  "ng": 0
 },
 {
  "id": "demo-v2-u1-3",
  "tanggal": "2026-08-27",
  "shift": "DAY",
  "unitId": "u1",
  "kode": "W09",
  "noBody": "S-240903",
  "rows": {
   "FENDER LH": {
    "dL": [
     0.32,
     0.26,
     0.37
    ],
    "da": [
     0.09,
     0.14,
     0.07
    ],
    "db": [
     0.38,
     0.14,
     0.09
    ],
    "dE": [
     0.28,
     0.31,
     0.26
    ]
   },
   "FR BUMPER LH": {
    "dL": [
     1.32,
     0.28,
     0.24
    ],
    "da": [
     0.05,
     0.08,
     0.04
    ],
    "db": [
     0.07,
     0.11,
     0.06
    ],
    "dE": [
     0.18,
     0.24,
     0.2
    ]
   },
   "FENDER RH": {
    "dL": [
     0.46,
     0.41,
     0.51
    ],
    "da": [
     0.18,
     0.17,
     0.23
    ],
    "db": [
     0.17,
     0.18,
     0.15
    ],
    "dE": [
     0.39,
     0.35,
     0.41
    ]
   },
   "FR BUMPER RH": {
    "dL": [
     -0.37,
     -0.32,
     -0.46
    ],
    "da": [
     -0.05,
     0.02,
     0.06
    ],
    "db": [
     -0.11,
     0.05,
     0.09
    ],
    "dE": [
     0.28,
     0.26,
     0.32
    ]
   },
   "QUARTER LH": {
    "dL": [
     0.23,
     0.28,
     0.26
    ],
    "da": [
     0.07,
     0.11,
     0.09
    ],
    "db": [
     0.14,
     0.18,
     0.13
    ],
    "dE": [
     0.32,
     0.37,
     0.29
    ]
   },
   "QUARTER RH": {
    "dL": [
     -0.28,
     -0.23,
     -0.37
    ],
    "da": [
     0.05,
     0.07,
     0.03
    ],
    "db": [
     -0.09,
     -0.05,
     0.07
    ],
    "dE": [
     0.23,
     0.28,
     0.25
    ]
   },
   "RR BUMPER LH": {
    "dL": [
     0.55,
     0.51,
     0.6
    ],
    "da": [
     0.17,
     0.2,
     0.14
    ],
    "db": [
     0.18,
     0.23,
     0.17
    ],
    "dE": [
     0.51,
     0.46,
     0.53
    ]
   },
   "RR BUMPER RH": {
    "dL": [
     0.39,
     0.35,
     0.46
    ],
    "da": [
     0.09,
     0.13,
     0.08
    ],
    "db": [
     0.11,
     0.15,
     0.1
    ],
    "dE": [
     0.31,
     0.28,
     0.35
    ]
   }
  },
  "maxDE": 0.53,
  "ng": 2
 },
 {
  "id": "demo-v2-u2-1",
  "tanggal": "2026-08-25",
  "shift": "DAY",
  "unitId": "u2",
  "kode": "W09",
  "noBody": "R-240901",
  "rows": {
   "FENDER LH": {
    "dL": [
     0.31,
     0.25,
     0.36
    ],
    "da": [
     0.09,
     0.13,
     0.07
    ],
    "db": [
     0.11,
     0.13,
     0.09
    ],
    "dE": [
     0.27,
     0.31,
     0.25
    ]
   },
   "FR BUMPER LH": {
    "dL": [
     0.2,
     0.27,
     0.23
    ],
    "da": [
     0.05,
     0.08,
     0.04
    ],
    "db": [
     0.07,
     0.11,
     0.06
    ],
    "dE": [
     0.18,
     0.23,
     0.2
    ]
   },
   "FENDER RH": {
    "dL": [
     0.45,
     0.41,
     0.5
    ],
    "da": [
     0.18,
     0.16,
     0.22
    ],
    "db": [
     0.16,
     0.18,
     0.14
    ],
    "dE": [
     0.38,
     0.34,
     0.41
    ]
   },
   "FR BUMPER RH": {
    "dL": [
     -0.36,
     -0.31,
     -0.45
    ],
    "da": [
     -0.04,
     0.02,
     0.05
    ],
    "db": [
     -0.11,
     0.05,
     0.09
    ],
    "dE": [
     0.27,
     0.25,
     0.31
    ]
   },
   "QUARTER LH": {
    "dL": [
     0.22,
     0.27,
     0.25
    ],
    "da": [
     0.07,
     0.11,
     0.09
    ],
    "db": [
     0.13,
     0.18,
     0.13
    ],
    "dE": [
     0.31,
     0.36,
     0.29
    ]
   },
   "QUARTER RH": {
    "dL": [
     -0.27,
     -0.22,
     -0.36
    ],
    "da": [
     0.05,
     0.07,
     0.03
    ],
    "db": [
     -0.09,
     -0.04,
     0.07
    ],
    "dE": [
     0.22,
     0.27,
     0.24
    ]
   },
   "RR BUMPER LH": {
    "dL": [
     0.54,
     0.5,
     0.59
    ],
    "da": [
     0.16,
     0.2,
     0.13
    ],
    "db": [
     0.18,
     0.22,
     0.16
    ],
    "dE": [
     0.5,
     0.45,
     0.52
    ]
   },
   "RR BUMPER RH": {
    "dL": [
     0.38,
     0.34,
     0.45
    ],
    "da": [
     0.09,
     0.13,
     0.08
    ],
    "db": [
     0.11,
     0.14,
     0.1
    ],
    "dE": [
     0.31,
     0.27,
     0.34
    ]
   }
  },
  "maxDE": 0.52,
  "ng": 0
 },
 {
  "id": "demo-v2-u2-2",
  "tanggal": "2026-08-26",
  "shift": "NIGHT",
  "unitId": "u2",
  "kode": "W09",
  "noBody": "R-240902",
  "rows": {
   "FENDER LH": {
    "dL": [
     0.33,
     0.26,
     0.38
    ],
    "da": [
     0.09,
     0.14,
     0.08
    ],
    "db": [
     0.11,
     0.14,
     0.09
    ],
    "dE": [
     0.28,
     0.32,
     0.26
    ]
   },
   "FR BUMPER LH": {
    "dL": [
     0.21,
     0.28,
     0.24
    ],
    "da": [
     0.05,
     0.08,
     0.04
    ],
    "db": [
     0.08,
     0.11,
     0.07
    ],
    "dE": [
     0.19,
     0.24,
     0.21
    ]
   },
   "FENDER RH": {
    "dL": [
     0.47,
     0.42,
     0.52
    ],
    "da": [
     0.19,
     0.52,
     0.24
    ],
    "db": [
     0.17,
     0.19,
     0.15
    ],
    "dE": [
     0.39,
     0.36,
     0.42
    ]
   },
   "FR BUMPER RH": {
    "dL": [
     -0.38,
     -0.33,
     -0.47
    ],
    "da": [
     -0.05,
     0.02,
     0.06
    ],
    "db": [
     -0.11,
     0.05,
     0.09
    ],
    "dE": [
     0.28,
     0.26,
     0.33
    ]
   },
   "QUARTER LH": {
    "dL": [
     0.24,
     0.28,
     0.26
    ],
    "da": [
     0.08,
     0.11,
     0.09
    ],
    "db": [
     0.14,
     0.19,
     0.13
    ],
    "dE": [
     0.33,
     0.38,
     0.3
    ]
   },
   "QUARTER RH": {
    "dL": [
     -0.28,
     -0.23,
     -0.38
    ],
    "da": [
     0.05,
     0.08,
     0.03
    ],
    "db": [
     -0.09,
     -0.05,
     0.08
    ],
    "dE": [
     0.24,
     0.28,
     0.25
    ]
   },
   "RR BUMPER LH": {
    "dL": [
     0.56,
     1.18,
     0.61
    ],
    "da": [
     0.17,
     0.21,
     0.14
    ],
    "db": [
     0.19,
     0.24,
     0.17
    ],
    "dE": [
     0.52,
     0.47,
     0.55
    ]
   },
   "RR BUMPER RH": {
    "dL": [
     0.39,
     0.36,
     0.47
    ],
    "da": [
     0.09,
     0.13,
     0.08
    ],
    "db": [
     0.11,
     0.15,
     0.1
    ],
    "dE": [
     0.32,
     0.28,
     0.36
    ]
   }
  },
  "maxDE": 0.55,
  "ng": 2
 },
 {
  "id": "demo-v2-u2-3",
  "tanggal": "2026-08-27",
  "shift": "DAY",
  "unitId": "u2",
  "kode": "W09",
  "noBody": "R-240903",
  "rows": {
   "FENDER LH": {
    "dL": [
     0.34,
     0.27,
     0.39
    ],
    "da": [
     0.1,
     0.15,
     0.08
    ],
    "db": [
     0.12,
     0.15,
     0.1
    ],
    "dE": [
     0.29,
     0.33,
     0.27
    ]
   },
   "FR BUMPER LH": {
    "dL": [
     0.22,
     0.29,
     0.25
    ],
    "da": [
     0.05,
     0.09,
     0.04
    ],
    "db": [
     0.08,
     0.12,
     0.07
    ],
    "dE": [
     0.2,
     0.25,
     0.22
    ]
   },
   "FENDER RH": {
    "dL": [
     0.49,
     0.44,
     0.54
    ],
    "da": [
     0.2,
     0.18,
     0.25
    ],
    "db": [
     0.18,
     0.2,
     0.16
    ],
    "dE": [
     0.41,
     0.37,
     0.44
    ]
   },
   "FR BUMPER RH": {
    "dL": [
     -0.39,
     -0.34,
     -0.49
    ],
    "da": [
     -0.05,
     0.02,
     0.06
    ],
    "db": [
     -0.12,
     0.05,
     0.1
    ],
    "dE": [
     0.29,
     0.27,
     0.34
    ]
   },
   "QUARTER LH": {
    "dL": [
     0.25,
     0.29,
     0.27
    ],
    "da": [
     0.08,
     0.12,
     0.1
    ],
    "db": [
     0.15,
     0.2,
     0.14
    ],
    "dE": [
     0.34,
     0.39,
     0.31
    ]
   },
   "QUARTER RH": {
    "dL": [
     -0.29,
     -0.24,
     -0.39
    ],
    "da": [
     0.05,
     0.08,
     0.03
    ],
    "db": [
     -0.1,
     -0.05,
     0.08
    ],
    "dE": [
     0.25,
     0.29,
     0.26
    ]
   },
   "RR BUMPER LH": {
    "dL": [
     0.59,
     0.54,
     0.64
    ],
    "da": [
     0.18,
     0.22,
     0.15
    ],
    "db": [
     0.2,
     0.25,
     0.18
    ],
    "dE": [
     0.54,
     0.49,
     0.57
    ]
   },
   "RR BUMPER RH": {
    "dL": [
     0.41,
     0.37,
     0.49
    ],
    "da": [
     0.1,
     0.14,
     0.09
    ],
    "db": [
     0.12,
     0.16,
     0.11
    ],
    "dE": [
     0.33,
     0.29,
     0.37
    ]
   }
  },
  "maxDE": 0.57,
  "ng": 0
 },
 {
  "id": "demo-v2-u3-1",
  "tanggal": "2026-08-25",
  "shift": "DAY",
  "unitId": "u3",
  "kode": "W09",
  "noBody": "X-240901",
  "rows": {
   "FENDER LH": {
    "dL": [
     0.34,
     0.27,
     0.38
    ],
    "da": [
     0.1,
     0.14,
     0.08
    ],
    "db": [
     0.12,
     0.14,
     0.1
    ],
    "dE": [
     0.29,
     0.33,
     0.27
    ]
   },
   "FR BUMPER LH": {
    "dL": [
     0.21,
     0.29,
     0.25
    ],
    "da": [
     0.05,
     0.09,
     0.04
    ],
    "db": [
     0.08,
     0.12,
     0.07
    ],
    "dE": [
     0.19,
     0.25,
     0.21
    ]
   },
   "FENDER RH": {
    "dL": [
     0.48,
     0.43,
     0.53
    ],
    "da": [
     0.19,
     0.17,
     0.24
    ],
    "db": [
     0.17,
     0.19,
     0.15
    ],
    "dE": [
     0.4,
     0.36,
     0.43
    ]
   },
   "FR BUMPER RH": {
    "dL": [
     -0.38,
     -0.34,
     -0.48
    ],
    "da": [
     -0.05,
     0.02,
     0.06
    ],
    "db": [
     -0.12,
     0.05,
     0.1
    ],
    "dE": [
     0.29,
     0.27,
     0.34
    ]
   },
   "QUARTER LH": {
    "dL": [
     0.24,
     0.29,
     0.27
    ],
    "da": [
     0.08,
     0.12,
     0.1
    ],
    "db": [
     0.14,
     0.19,
     0.13
    ],
    "dE": [
     0.34,
     0.38,
     0.31
    ]
   },
   "QUARTER RH": {
    "dL": [
     -0.29,
     -0.24,
     -0.38
    ],
    "da": [
     0.05,
     0.08,
     0.03
    ],
    "db": [
     -0.1,
     -0.05,
     0.08
    ],
    "dE": [
     0.24,
     0.29,
     0.26
    ]
   },
   "RR BUMPER LH": {
    "dL": [
     0.58,
     0.53,
     0.62
    ],
    "da": [
     0.17,
     0.21,
     0.14
    ],
    "db": [
     0.19,
     0.24,
     0.17
    ],
    "dE": [
     0.53,
     0.48,
     0.56
    ]
   },
   "RR BUMPER RH": {
    "dL": [
     0.4,
     0.36,
     0.48
    ],
    "da": [
     0.1,
     0.13,
     0.09
    ],
    "db": [
     0.12,
     0.15,
     0.11
    ],
    "dE": [
     0.33,
     0.29,
     0.36
    ]
   }
  },
  "maxDE": 0.56,
  "ng": 0
 },
 {
  "id": "demo-v2-u3-2",
  "tanggal": "2026-08-26",
  "shift": "NIGHT",
  "unitId": "u3",
  "kode": "W09",
  "noBody": "X-240902",
  "rows": {
   "FENDER LH": {
    "dL": [
     0.35,
     0.28,
     0.4
    ],
    "da": [
     0.1,
     0.15,
     0.08
    ],
    "db": [
     0.12,
     0.15,
     0.1
    ],
    "dE": [
     0.3,
     0.34,
     0.28
    ]
   },
   "FR BUMPER LH": {
    "dL": [
     0.22,
     0.3,
     0.26
    ],
    "da": [
     0.05,
     0.09,
     0.04
    ],
    "db": [
     0.08,
     0.12,
     0.07
    ],
    "dE": [
     0.2,
     0.26,
     0.22
    ]
   },
   "FENDER RH": {
    "dL": [
     0.5,
     0.45,
     0.55
    ],
    "da": [
     0.2,
     0.18,
     0.25
    ],
    "db": [
     0.18,
     0.2,
     0.16
    ],
    "dE": [
     0.42,
     0.38,
     0.45
    ]
   },
   "FR BUMPER RH": {
    "dL": [
     -0.4,
     -0.35,
     -0.5
    ],
    "da": [
     -0.05,
     0.02,
     0.06
    ],
    "db": [
     -0.12,
     0.05,
     0.1
    ],
    "dE": [
     0.3,
     0.28,
     0.35
    ]
   },
   "QUARTER LH": {
    "dL": [
     0.25,
     0.3,
     0.28
    ],
    "da": [
     0.08,
     0.12,
     0.1
    ],
    "db": [
     0.15,
     0.2,
     0.14
    ],
    "dE": [
     0.35,
     0.4,
     0.32
    ]
   },
   "QUARTER RH": {
    "dL": [
     -0.3,
     -0.25,
     -0.4
    ],
    "da": [
     0.05,
     0.08,
     0.03
    ],
    "db": [
     -0.1,
     -0.05,
     0.08
    ],
    "dE": [
     0.25,
     0.3,
     0.27
    ]
   },
   "RR BUMPER LH": {
    "dL": [
     0.6,
     0.55,
     0.65
    ],
    "da": [
     0.18,
     0.22,
     0.15
    ],
    "db": [
     0.2,
     0.25,
     0.18
    ],
    "dE": [
     0.55,
     0.5,
     0.58
    ]
   },
   "RR BUMPER RH": {
    "dL": [
     0.42,
     0.38,
     0.5
    ],
    "da": [
     0.1,
     0.14,
     0.09
    ],
    "db": [
     0.12,
     0.16,
     0.11
    ],
    "dE": [
     0.34,
     0.3,
     0.38
    ]
   }
  },
  "maxDE": 0.58,
  "ng": 0
 },
 {
  "id": "demo-v2-u3-3",
  "tanggal": "2026-08-27",
  "shift": "DAY",
  "unitId": "u3",
  "kode": "W09",
  "noBody": "X-240903",
  "rows": {
   "FENDER LH": {
    "dL": [
     0.36,
     0.29,
     0.42
    ],
    "da": [
     0.1,
     0.16,
     0.08
    ],
    "db": [
     0.12,
     0.16,
     0.1
    ],
    "dE": [
     0.31,
     0.35,
     0.29
    ]
   },
   "FR BUMPER LH": {
    "dL": [
     0.23,
     0.31,
     0.27
    ],
    "da": [
     0.05,
     0.09,
     0.04
    ],
    "db": [
     0.08,
     0.12,
     0.07
    ],
    "dE": [
     0.21,
     0.27,
     0.23
    ]
   },
   "FENDER RH": {
    "dL": [
     0.52,
     0.47,
     0.57
    ],
    "da": [
     0.21,
     0.19,
     0.26
    ],
    "db": [
     0.19,
     0.21,
     0.17
    ],
    "dE": [
     0.44,
     0.4,
     0.47
    ]
   },
   "FR BUMPER RH": {
    "dL": [
     -0.42,
     -0.36,
     -0.52
    ],
    "da": [
     -0.05,
     0.02,
     0.06
    ],
    "db": [
     -0.12,
     0.05,
     0.1
    ],
    "dE": [
     0.31,
     0.29,
     0.36
    ]
   },
   "QUARTER LH": {
    "dL": [
     0.26,
     0.31,
     0.29
    ],
    "da": [
     0.08,
     0.12,
     0.1
    ],
    "db": [
     0.16,
     0.21,
     0.15
    ],
    "dE": [
     0.36,
     0.42,
     0.33
    ]
   },
   "QUARTER RH": {
    "dL": [
     -1.15,
     -0.26,
     -0.42
    ],
    "da": [
     0.05,
     0.08,
     0.03
    ],
    "db": [
     -0.1,
     -0.05,
     0.08
    ],
    "dE": [
     0.26,
     0.31,
     0.28
    ]
   },
   "RR BUMPER LH": {
    "dL": [
     0.62,
     0.57,
     -1.22
    ],
    "da": [
     0.19,
     0.23,
     0.16
    ],
    "db": [
     0.21,
     0.26,
     0.19
    ],
    "dE": [
     0.57,
     0.52,
     0.6
    ]
   },
   "RR BUMPER RH": {
    "dL": [
     0.44,
     0.4,
     0.52
    ],
    "da": [
     0.1,
     0.15,
     0.09
    ],
    "db": [
     0.12,
     0.17,
     0.11
    ],
    "dE": [
     0.35,
     0.31,
     0.4
    ]
   }
  },
  "maxDE": 0.6,
  "ng": 2
 },
 {
  "id": "demo-v2-u4-1",
  "tanggal": "2026-08-25",
  "shift": "DAY",
  "unitId": "u4",
  "kode": "W09",
  "noBody": "A-240901",
  "rows": {
   "FENDER LH": {
    "dL": [
     0.36,
     0.29,
     0.41
    ],
    "da": [
     0.1,
     0.15,
     0.08
    ],
    "db": [
     0.12,
     0.15,
     0.1
    ],
    "dE": [
     0.31,
     0.35,
     0.29
    ]
   },
   "FR BUMPER LH": {
    "dL": [
     0.22,
     0.31,
     0.27
    ],
    "da": [
     0.05,
     0.09,
     0.04
    ],
    "db": [
     0.08,
     0.12,
     0.07
    ],
    "dE": [
     0.2,
     0.27,
     0.22
    ]
   },
   "FENDER RH": {
    "dL": [
     0.51,
     0.46,
     0.56
    ],
    "da": [
     0.2,
     0.18,
     0.26
    ],
    "db": [
     0.18,
     0.2,
     0.16
    ],
    "dE": [
     0.43,
     0.39,
     0.46
    ]
   },
   "FR BUMPER RH": {
    "dL": [
     -0.41,
     -0.36,
     -0.51
    ],
    "da": [
     -0.05,
     0.02,
     0.06
    ],
    "db": [
     -0.12,
     0.05,
     0.1
    ],
    "dE": [
     0.31,
     0.29,
     0.36
    ]
   },
   "QUARTER LH": {
    "dL": [
     0.26,
     0.31,
     0.29
    ],
    "da": [
     0.08,
     0.12,
     0.1
    ],
    "db": [
     0.15,
     0.2,
     0.14
    ],
    "dE": [
     0.36,
     0.41,
     0.33
    ]
   },
   "QUARTER RH": {
    "dL": [
     -0.31,
     -0.25,
     -0.41
    ],
    "da": [
     0.05,
     0.08,
     0.03
    ],
    "db": [
     -0.1,
     -0.05,
     0.08
    ],
    "dE": [
     0.26,
     0.31,
     0.28
    ]
   },
   "RR BUMPER LH": {
    "dL": [
     0.61,
     0.56,
     0.66
    ],
    "da": [
     0.18,
     0.22,
     0.15
    ],
    "db": [
     0.2,
     0.26,
     0.18
    ],
    "dE": [
     0.56,
     0.51,
     0.59
    ]
   },
   "RR BUMPER RH": {
    "dL": [
     0.43,
     0.39,
     0.51
    ],
    "da": [
     0.1,
     0.14,
     0.09
    ],
    "db": [
     0.12,
     0.16,
     0.11
    ],
    "dE": [
     0.35,
     0.31,
     0.39
    ]
   }
  },
  "maxDE": 0.59,
  "ng": 0
 },
 {
  "id": "demo-v2-u4-2",
  "tanggal": "2026-08-26",
  "shift": "NIGHT",
  "unitId": "u4",
  "kode": "W09",
  "noBody": "A-240902",
  "rows": {
   "FENDER LH": {
    "dL": [
     0.37,
     0.3,
     0.42
    ],
    "da": [
     0.11,
     0.16,
     0.08
    ],
    "db": [
     0.13,
     0.16,
     0.11
    ],
    "dE": [
     0.32,
     0.36,
     0.3
    ]
   },
   "FR BUMPER LH": {
    "dL": [
     1.35,
     0.32,
     0.28
    ],
    "da": [
     0.05,
     0.1,
     0.04
    ],
    "db": [
     0.08,
     0.13,
     0.07
    ],
    "dE": [
     0.21,
     0.28,
     0.23
    ]
   },
   "FENDER RH": {
    "dL": [
     0.53,
     0.48,
     0.58
    ],
    "da": [
     0.21,
     0.47,
     0.27
    ],
    "db": [
     0.19,
     0.21,
     0.17
    ],
    "dE": [
     0.45,
     0.4,
     0.48
    ]
   },
   "FR BUMPER RH": {
    "dL": [
     -0.42,
     -0.37,
     -0.53
    ],
    "da": [
     -0.05,
     0.02,
     0.06
    ],
    "db": [
     -0.13,
     0.05,
     0.11
    ],
    "dE": [
     0.32,
     0.3,
     0.37
    ]
   },
   "QUARTER LH": {
    "dL": [
     0.27,
     0.32,
     0.3
    ],
    "da": [
     0.08,
     0.13,
     0.11
    ],
    "db": [
     0.16,
     0.21,
     0.55
    ],
    "dE": [
     0.37,
     0.42,
     0.34
    ]
   },
   "QUARTER RH": {
    "dL": [
     -0.32,
     -0.26,
     -0.42
    ],
    "da": [
     0.05,
     0.08,
     0.03
    ],
    "db": [
     -0.11,
     -0.05,
     0.08
    ],
    "dE": [
     0.27,
     0.32,
     0.29
    ]
   },
   "RR BUMPER LH": {
    "dL": [
     0.64,
     0.58,
     0.69
    ],
    "da": [
     0.19,
     0.23,
     0.16
    ],
    "db": [
     0.21,
     0.27,
     0.19
    ],
    "dE": [
     0.58,
     0.53,
     0.61
    ]
   },
   "RR BUMPER RH": {
    "dL": [
     0.45,
     0.4,
     0.53
    ],
    "da": [
     0.11,
     0.15,
     0.1
    ],
    "db": [
     0.13,
     0.17,
     0.12
    ],
    "dE": [
     0.36,
     0.32,
     0.4
    ]
   }
  },
  "maxDE": 0.61,
  "ng": 3
 },
 {
  "id": "demo-v2-u4-3",
  "tanggal": "2026-08-27",
  "shift": "DAY",
  "unitId": "u4",
  "kode": "W09",
  "noBody": "A-240903",
  "rows": {
   "FENDER LH": {
    "dL": [
     0.39,
     0.31,
     0.44
    ],
    "da": [
     0.11,
     0.17,
     0.09
    ],
    "db": [
     0.13,
     0.17,
     0.11
    ],
    "dE": [
     0.33,
     0.37,
     0.31
    ]
   },
   "FR BUMPER LH": {
    "dL": [
     0.24,
     0.33,
     0.29
    ],
    "da": [
     0.06,
     0.1,
     0.04
    ],
    "db": [
     0.09,
     0.13,
     0.08
    ],
    "dE": [
     0.22,
     0.29,
     0.24
    ]
   },
   "FENDER RH": {
    "dL": [
     0.55,
     0.5,
     0.61
    ],
    "da": [
     0.22,
     0.2,
     0.28
    ],
    "db": [
     0.2,
     0.22,
     0.18
    ],
    "dE": [
     0.46,
     0.42,
     0.5
    ]
   },
   "FR BUMPER RH": {
    "dL": [
     -0.44,
     -0.38,
     -0.55
    ],
    "da": [
     -0.06,
     0.02,
     0.07
    ],
    "db": [
     -0.13,
     0.06,
     0.11
    ],
    "dE": [
     0.33,
     0.31,
     0.39
    ]
   },
   "QUARTER LH": {
    "dL": [
     0.28,
     0.33,
     0.31
    ],
    "da": [
     0.09,
     0.13,
     0.11
    ],
    "db": [
     0.17,
     0.22,
     0.15
    ],
    "dE": [
     0.39,
     0.44,
     0.35
    ]
   },
   "QUARTER RH": {
    "dL": [
     -0.33,
     -0.28,
     -0.44
    ],
    "da": [
     0.06,
     0.09,
     0.03
    ],
    "db": [
     -0.11,
     -0.06,
     0.09
    ],
    "dE": [
     0.28,
     0.33,
     0.3
    ]
   },
   "RR BUMPER LH": {
    "dL": [
     0.66,
     0.61,
     0.72
    ],
    "da": [
     0.2,
     0.24,
     0.17
    ],
    "db": [
     0.22,
     0.28,
     0.2
    ],
    "dE": [
     0.61,
     0.55,
     0.64
    ]
   },
   "RR BUMPER RH": {
    "dL": [
     0.46,
     0.42,
     0.55
    ],
    "da": [
     0.11,
     0.15,
     0.1
    ],
    "db": [
     0.13,
     0.18,
     0.12
    ],
    "dE": [
     0.37,
     0.33,
     0.42
    ]
   }
  },
  "maxDE": 0.64,
  "ng": 0
 },
 {
  "id": "demo-v2-u5-1",
  "tanggal": "2026-08-25",
  "shift": "DAY",
  "unitId": "u5",
  "kode": "W09",
  "noBody": "T-240901",
  "rows": {
   "FENDER LH": {
    "dL": [
     0.38,
     0.3,
     0.43
    ],
    "da": [
     0.11,
     0.16,
     0.09
    ],
    "db": [
     0.13,
     0.16,
     0.11
    ],
    "dE": [
     0.32,
     0.37,
     0.3
    ]
   },
   "FR BUMPER LH": {
    "dL": [
     0.24,
     0.32,
     0.28
    ],
    "da": [
     0.05,
     0.1,
     0.04
    ],
    "db": [
     0.09,
     0.13,
     0.08
    ],
    "dE": [
     0.22,
     0.28,
     0.24
    ]
   },
   "FENDER RH": {
    "dL": [
     0.54,
     0.49,
     0.59
    ],
    "da": [
     0.22,
     0.19,
     0.27
    ],
    "db": [
     0.19,
     0.22,
     0.17
    ],
    "dE": [
     0.45,
     0.41,
     0.49
    ]
   },
   "FR BUMPER RH": {
    "dL": [
     -0.43,
     -0.38,
     -0.54
    ],
    "da": [
     -0.05,
     0.02,
     0.06
    ],
    "db": [
     -0.13,
     0.05,
     0.11
    ],
    "dE": [
     0.32,
     0.3,
     0.38
    ]
   },
   "QUARTER LH": {
    "dL": [
     0.27,
     0.32,
     0.3
    ],
    "da": [
     0.09,
     0.13,
     0.11
    ],
    "db": [
     0.16,
     0.22,
     0.15
    ],
    "dE": [
     0.38,
     0.43,
     0.35
    ]
   },
   "QUARTER RH": {
    "dL": [
     -0.32,
     -0.27,
     -0.43
    ],
    "da": [
     0.05,
     0.09,
     0.03
    ],
    "db": [
     -0.11,
     -0.05,
     0.09
    ],
    "dE": [
     0.27,
     0.32,
     0.29
    ]
   },
   "RR BUMPER LH": {
    "dL": [
     0.65,
     0.59,
     0.7
    ],
    "da": [
     0.19,
     0.24,
     0.16
    ],
    "db": [
     0.22,
     0.27,
     0.19
    ],
    "dE": [
     0.59,
     0.54,
     0.63
    ]
   },
   "RR BUMPER RH": {
    "dL": [
     0.45,
     0.41,
     0.54
    ],
    "da": [
     0.11,
     0.15,
     0.1
    ],
    "db": [
     0.13,
     0.17,
     0.12
    ],
    "dE": [
     0.37,
     0.32,
     0.41
    ]
   }
  },
  "maxDE": 0.63,
  "ng": 0
 },
 {
  "id": "demo-v2-u5-2",
  "tanggal": "2026-08-26",
  "shift": "NIGHT",
  "unitId": "u5",
  "kode": "W09",
  "noBody": "T-240902",
  "rows": {
   "FENDER LH": {
    "dL": [
     0.39,
     0.31,
     0.45
    ],
    "da": [
     0.11,
     0.17,
     0.09
    ],
    "db": [
     0.13,
     0.17,
     0.11
    ],
    "dE": [
     0.34,
     0.38,
     0.31
    ]
   },
   "FR BUMPER LH": {
    "dL": [
     0.25,
     0.34,
     0.29
    ],
    "da": [
     0.06,
     0.1,
     0.04
    ],
    "db": [
     0.09,
     0.13,
     0.08
    ],
    "dE": [
     0.22,
     0.29,
     0.25
    ]
   },
   "FENDER RH": {
    "dL": [
     0.56,
     0.5,
     0.62
    ],
    "da": [
     0.22,
     0.2,
     0.28
    ],
    "db": [
     0.2,
     0.22,
     0.18
    ],
    "dE": [
     0.47,
     0.43,
     0.5
    ]
   },
   "FR BUMPER RH": {
    "dL": [
     -0.45,
     -0.39,
     -0.56
    ],
    "da": [
     -0.06,
     0.02,
     0.07
    ],
    "db": [
     -0.13,
     0.06,
     0.11
    ],
    "dE": [
     0.34,
     0.31,
     0.39
    ]
   },
   "QUARTER LH": {
    "dL": [
     0.28,
     0.34,
     0.31
    ],
    "da": [
     0.09,
     0.13,
     0.11
    ],
    "db": [
     0.17,
     0.22,
     0.16
    ],
    "dE": [
     0.39,
     0.45,
     0.36
    ]
   },
   "QUARTER RH": {
    "dL": [
     -0.34,
     -0.28,
     -0.45
    ],
    "da": [
     0.06,
     0.09,
     0.03
    ],
    "db": [
     -0.11,
     -0.06,
     0.09
    ],
    "dE": [
     0.28,
     0.34,
     0.3
    ]
   },
   "RR BUMPER LH": {
    "dL": [
     0.67,
     0.62,
     0.73
    ],
    "da": [
     0.2,
     0.25,
     0.17
    ],
    "db": [
     0.22,
     0.28,
     0.2
    ],
    "dE": [
     0.62,
     0.56,
     0.65
    ]
   },
   "RR BUMPER RH": {
    "dL": [
     0.47,
     0.43,
     0.56
    ],
    "da": [
     0.11,
     0.16,
     0.1
    ],
    "db": [
     0.13,
     0.18,
     0.12
    ],
    "dE": [
     0.38,
     0.34,
     0.43
    ]
   }
  },
  "maxDE": 0.65,
  "ng": 0
 },
 {
  "id": "demo-v2-u5-3",
  "tanggal": "2026-08-27",
  "shift": "DAY",
  "unitId": "u5",
  "kode": "W09",
  "noBody": "T-240903",
  "rows": {
   "FENDER LH": {
    "dL": [
     0.41,
     0.32,
     0.46
    ],
    "da": [
     0.12,
     0.17,
     0.09
    ],
    "db": [
     0.14,
     0.17,
     0.12
    ],
    "dE": [
     0.35,
     0.39,
     0.32
    ]
   },
   "FR BUMPER LH": {
    "dL": [
     0.26,
     0.35,
     0.3
    ],
    "da": [
     0.06,
     0.1,
     0.05
    ],
    "db": [
     0.09,
     0.14,
     0.08
    ],
    "dE": [
     0.23,
     0.3,
     0.26
    ]
   },
   "FENDER RH": {
    "dL": [
     0.58,
     0.52,
     1.12
    ],
    "da": [
     0.23,
     0.21,
     0.29
    ],
    "db": [
     0.21,
     0.23,
     0.19
    ],
    "dE": [
     0.49,
     0.44,
     0.52
    ]
   },
   "FR BUMPER RH": {
    "dL": [
     -0.46,
     -0.41,
     -0.58
    ],
    "da": [
     -0.06,
     0.02,
     0.07
    ],
    "db": [
     -0.14,
     0.06,
     0.12
    ],
    "dE": [
     0.35,
     0.32,
     0.41
    ]
   },
   "QUARTER LH": {
    "dL": [
     0.29,
     0.35,
     0.32
    ],
    "da": [
     0.09,
     0.14,
     0.12
    ],
    "db": [
     0.17,
     0.23,
     0.16
    ],
    "dE": [
     0.41,
     0.46,
     0.37
    ]
   },
   "QUARTER RH": {
    "dL": [
     -0.35,
     -0.29,
     -0.46
    ],
    "da": [
     0.06,
     0.09,
     0.03
    ],
    "db": [
     -0.12,
     -0.06,
     0.09
    ],
    "dE": [
     0.29,
     0.35,
     0.31
    ]
   },
   "RR BUMPER LH": {
    "dL": [
     0.7,
     1.25,
     0.75
    ],
    "da": [
     0.21,
     0.26,
     0.17
    ],
    "db": [
     0.23,
     0.29,
     0.21
    ],
    "dE": [
     0.64,
     0.58,
     0.67
    ]
   },
   "RR BUMPER RH": {
    "dL": [
     0.49,
     0.44,
     0.58
    ],
    "da": [
     0.12,
     0.16,
     0.1
    ],
    "db": [
     0.14,
     0.19,
     0.13
    ],
    "dE": [
     0.39,
     0.35,
     0.44
    ]
   }
  },
  "maxDE": 0.67,
  "ng": 2
 }
];

const DB_KEY = 'monitoring-color-db';
const SESS_TTL = 7 * 24 * 3600 * 1000; // 7 hari

// ---------- Upstash REST (format resmi: command JSON array) ----------
async function upCmd(cmd){
  let r;
  try{
    r = await fetch(UP_URL, {
      method: 'POST',
      headers: { Authorization: `Bearer ${UP_TOK}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(cmd)
    });
  }catch(fetchErr){
    throw new Error('Tidak bisa terhubung ke Upstash (' + fetchErr.message + '). Cek: 1) Database Upstash masih aktif? 2) URL & Token di Vercel Environment Variables benar?');
  }
  if(r.status === 401) throw new Error('Upstash menolak token (401) — cek UPSTASH_REDIS_REST_URL & TOKEN di Vercel Environment Variables');
  if(!r.ok) throw new Error('Upstash HTTP ' + r.status);
  const j = await r.json();
  if(j.error) throw new Error('Upstash: ' + j.error);
  return ('result' in j) ? j.result : null;
}
async function upGet(key){
  const result = await upCmd(['get', key]);
  return result ? JSON.parse(result) : null;
}
async function upSet(key, val){
  await upCmd(['set', key, JSON.stringify(val)]);
}
async function upDel(key){
  await upCmd(['del', key]);
}

// ---------- password ----------
function hash(pw, salt){ return crypto.createHash('sha256').update(salt + ':' + pw).digest('hex'); }

// ---------- database default ----------
function defaultDB(){
  const candidates = [
    path.join(__dirname, 'seed-db.json'),
    path.join(__dirname, '../seed-db.json'),
    path.join(__dirname, '../../seed-db.json'),
    path.join(__dirname, '../../../seed-db.json')
  ];
  const seedPath = candidates.find(p => fs.existsSync(p)) || candidates[0];
  const seed = JSON.parse(fs.readFileSync(seedPath, 'utf8'));
  return {
    users: [
      {id:'QE1',    label:'Admin Utama',    role:'admin',    salt:'s1', pass: hash('qe1','s1')},
      {id:'Tosso1', label:'Operator Input', role:'operator', salt:'s2', pass: hash('tosso1','s2')},
      {id:'Tosso2', label:'Operator Input', role:'operator', salt:'s3', pass: hash('tosso2','s3')},
      {id:'QSS',    label:'Operator Input', role:'operator', salt:'s4', pass: hash('qss','s4')}
    ],
    units: seed.units,
    measurements: seed.measurements || []
  };
}
async function getDB(){
  if(!upOn()) throw new Error('Database cloud belum siap — env UPSTASH belum diisi');
  let db = await upGet(DB_KEY);
  if(!db){ db = defaultDB(); await upSet(DB_KEY, db); }
  return db;
}
async function saveDB(db){ db.savedAt = new Date().toISOString(); await upSet(DB_KEY, db); }

// ---------- session ----------
async function createSession(user){
  const sid = crypto.randomBytes(24).toString('hex');
  await upSet('sess:' + sid, { user: {id:user.id, role:user.role, label:user.label}, exp: Date.now() + SESS_TTL });
  return sid;
}
async function getSession(sid){
  if(!sid) return null;
  const s = await upGet('sess:' + sid);
  if(!s || (s.exp && Date.now() > s.exp)){ if(s) await upDel('sess:' + sid); return null; }
  return s.user;
}

const safeDB = db => ({ units: db.units, measurements: db.measurements });
const publicUser = u => ({ id: u.id, role: u.role, label: u.label });

// ---------- ROUTER UTAMA ----------
async function handle(method, pathname, body, cookies){
  try{
    // ---- LOGIN ----
    if(method === 'POST' && pathname === '/api/login'){
      const db = await getDB();
      const u = db.users.find(x => x.id.toLowerCase() === String(body.id||'').toLowerCase() && x.pass === hash(String(body.pw||''), x.salt));
      if(!u) return { status: 401, json: { error: 'ID atau password salah — cek lagi ya' } };
      const sid = await createSession(u);
      return { status: 200, json: { user: publicUser(u), db: safeDB(db) }, setCookie: `sid=${sid}; HttpOnly; Path=/; SameSite=Lax; Secure; Max-Age=${SESS_TTL/1000}` };
    }

    // ---- LOGOUT ----
    if(method === 'POST' && pathname === '/api/logout'){
      if(cookies.sid) await upDel('sess:' + cookies.sid);
      return { status: 200, json: { ok: true }, setCookie: 'sid=; HttpOnly; Path=/; Max-Age=0' };
    }

    // ---- PING (diagnosa koneksi Upstash) ----
    if(method === 'GET' && pathname === '/api/ping'){
      if(!upOn()) return { status: 500, json: { ok:false, error:'Env UPSTASH belum terpasang di Vercel (Environment Variables)' } };
      try{
        const res = await upCmd(['ping']);
        return { status: 200, json: { ok:true, ping: res, url: UP_URL.slice(0, 28) + '…' } };
      }catch(e){
        return { status: 500, json: { ok:false, error: e.message } };
      }
    }

    // ---- BOOTSTRAP ----
    if(method === 'GET' && pathname === '/api/bootstrap'){
      const user = await getSession(cookies.sid);
      if(!user) return { status: 200, json: { user: null, db: null } };
      const db = await getDB();
      return { status: 200, json: { user, db: safeDB(db) } };
    }

    const user = await getSession(cookies.sid);
    if(!user) return { status: 401, json: { error: 'Belum login' } };
    const db = await getDB();
    const isAdmin = user.role === 'admin';
    const deny = () => ({ status: 403, json: { error: 'Khusus admin — akun operator hanya bisa input data' } });

    // ---- BACKUP (admin): unduh seluruh database sebagai file JSON ----
    if(method === 'GET' && pathname === '/api/backup'){
      if(!isAdmin) return deny();
      const payload = {
        app: 'monitoring-color',
        exportedAt: new Date().toISOString(),
        units: db.units,
        measurements: db.measurements
      };
      return {
        status: 200,
        text: JSON.stringify(payload, null, 1),
        filename: 'backup-monitoring-color-' + new Date().toISOString().slice(0,10) + '.json'
      };
    }

    // ---- ISI DATA CONTOH (admin): merge data demo OK & NG utk semua unit ----
    if(method === 'POST' && pathname === '/api/demo'){
      if(!isAdmin) return deny();
      const recs = DEMO_DATA;
      const before = db.measurements.length;
      let added = 0;
      // urut lama → baru, unshift berulang = terbaru selalu di depan
      recs.slice().sort((a,b) => String(a.tanggal).localeCompare(String(b.tanggal))).forEach(src => {
        if(db.measurements.some(r => r.id === src.id)) return;
        const rec = JSON.parse(JSON.stringify(src));
        rec.maxDE = Math.max(...Object.values(rec.rows).flatMap(v => v.dE || []));
        rec.ng = L.hitungNG(rec).length;
        db.measurements.unshift(rec);
        added++;
      });
      // perbarui status warna W09 tiap unit dari record TERBARU-nya
      let touched = 0;
      for(const u of db.units){
        const unitRecs = db.measurements.filter(r => r.unitId === u.id);
        if(!unitRecs.length) continue;
        const latest = unitRecs.slice().sort((a,b) => String(b.tanggal).localeCompare(String(a.tanggal)))[0];
        const w = u.warna.find(x => x.kode === latest.kode);
        if(!w) continue;
        w.tanggal = latest.tanggal;
        w.status = latest.ng ? 'Perlu Cek' : 'Checked';
        w.lastUpdate = new Date().toISOString();
        u.updated = new Date().toISOString();
        touched++;
      }
      await saveDB(db);
      return { status: 200, json: { ok: true, added, skipped: recs.length - added, before, total: db.measurements.length, touched, db: safeDB(db) } };
    }

    // ---- RESTORE (admin): pulihkan database dari file backup ----
    if(method === 'POST' && pathname === '/api/restore'){
      if(!isAdmin) return deny();
      const data = body && body.data;
      if(!data || typeof data !== 'object' || Array.isArray(data))
        return { status: 400, json: { error: 'File tidak valid — gunakan file .json hasil Download Backup' } };
      if(!Array.isArray(data.units) || !data.units.length)
        return { status: 400, json: { error: 'Struktur backup tidak dikenali (data units tidak ada)' } };
      for(const u of data.units){
        if(!u || typeof u !== 'object' || !u.id || !Array.isArray(u.warna))
          return { status: 400, json: { error: 'Struktur unit di dalam file backup tidak valid' } };
      }
      db.units = data.units;
      db.measurements = Array.isArray(data.measurements) ? data.measurements : [];
      await saveDB(db);
      return { status: 200, json: { ok: true, db: safeDB(db), restored: { units: data.units.length, measurements: db.measurements.length } } };
    }

    // ---- INPUT PENGUKURAN (operator & admin) ----
    if(method === 'POST' && pathname === '/api/measurements'){
      const u = db.units.find(x => x.id === body.unitId);
      if(!u) return { status: 404, json: { error: 'Unit tidak ada' } };
      if(!body.tanggal || !body.rows || !Object.keys(body.rows).length) return { status: 400, json: { error: 'Data pengukuran tidak lengkap' } };
      const rec = {
        id: Date.now().toString(36) + Math.random().toString(36).slice(2,6),
        tanggal: String(body.tanggal), shift: String(body.shift||''), unitId: u.id,
        kode: String(body.kode||''), noBody: String(body.noBody||''), area: body.area || 'FULL',
        rows: body.rows
      };
      rec.maxDE = Math.max(...Object.values(rec.rows).flatMap(v => v.dE || []));
      rec.ng = L.hitungNG(rec).length;
      db.measurements.unshift(rec);
      const w = u.warna.find(x => x.kode === rec.kode);
      if(w){
        w.tanggal = rec.tanggal;
        w.status = rec.ng ? 'Perlu Cek' : 'Checked';
        w.lastUpdate = new Date().toISOString();
      }
      u.updated = new Date().toISOString();
      await saveDB(db);
      return { status: 200, json: { db: safeDB(db), rec } };
    }

    // ---- HAPUS PENGUKURAN (admin) ----
    let m = pathname.match(/^\/api\/measurements\/([^/]+)$/);
    if(method === 'DELETE' && m){
      if(!isAdmin) return deny();
      const before = db.measurements.length;
      db.measurements = db.measurements.filter(x => x.id !== m[1]);
      if(db.measurements.length === before) return { status: 404, json: { error: 'Record tidak ada' } };
      await saveDB(db);
      return { status: 200, json: { db: safeDB(db) } };
    }

    // ---- TAMBAH WARNA (admin) ----
    m = pathname.match(/^\/api\/units\/([^/]+)\/colors$/);
    if(method === 'POST' && m){
      if(!isAdmin) return deny();
      const u = db.units.find(x => x.id === m[1]);
      if(!u) return { status: 404, json: { error: 'Unit tidak ada' } };
      if(!body.nama || !String(body.nama).trim()) return { status: 400, json: { error: 'Nama warna wajib diisi' } };
      u.warna.push({
        id: Date.now().toString(36) + Math.random().toString(36).slice(2,6),
        nama: String(body.nama).trim(), kode: String(body.kode||'').trim(), hex: body.hex || '#cccccc',
        status: body.status || 'N/Y Check', tanggal: body.tanggal || '', catatan: '',
        lastUpdate: new Date().toISOString()
      });
      u.updated = new Date().toISOString();
      await saveDB(db);
      return { status: 200, json: { db: safeDB(db) } };
    }

    // ---- EDIT WARNA (admin) ----
    m = pathname.match(/^\/api\/units\/([^/]+)\/colors\/([^/]+)$/);
    if(method === 'PUT' && m){
      if(!isAdmin) return deny();
      const u = db.units.find(x => x.id === m[1]);
      if(!u) return { status: 404, json: { error: 'Unit tidak ada' } };
      const w = u.warna.find(x => x.id === m[2]);
      if(!w) return { status: 404, json: { error: 'Warna tidak ada' } };
      if(body.nama    !== undefined) w.nama    = String(body.nama).trim();
      if(body.kode    !== undefined) w.kode    = String(body.kode).trim();
      if(body.hex     !== undefined) w.hex     = body.hex;
      if(body.status  !== undefined) w.status  = body.status;
      if(body.tanggal !== undefined) w.tanggal = body.tanggal;
      w.lastUpdate = new Date().toISOString();
      u.updated = new Date().toISOString();
      await saveDB(db);
      return { status: 200, json: { db: safeDB(db) } };
    }

    // ---- HAPUS WARNA (admin) ----
    if(method === 'DELETE' && m){
      if(!isAdmin) return deny();
      const u = db.units.find(x => x.id === m[1]);
      if(!u) return { status: 404, json: { error: 'Unit tidak ada' } };
      const before = u.warna.length;
      u.warna = u.warna.filter(x => x.id !== m[2]);
      if(u.warna.length === before) return { status: 404, json: { error: 'Warna tidak ada' } };
      u.updated = new Date().toISOString();
      await saveDB(db);
      return { status: 200, json: { db: safeDB(db) } };
    }

    return { status: 404, json: { error: 'Endpoint tidak ada' } };
  }catch(e){
    return { status: 500, json: { error: e.message || 'Server error' } };
  }
}

module.exports = { handle };
