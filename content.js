/* Droplet Vertex — all site copy lives here (EN + ZH, same keys).
   Design files (*.html, styles.css, js/*) read from VX_CONTENT; edit words here only.
   Pages: index.html (home) + one page per entry in `order`. */
window.VX_CONTENT = {
  site: {
    email: 'support@dropletlabs.xyz',
    parent: 'https://dropletlabs.xyz',
    order: ['data', 'body', 'trust', 'work'],
    hrefs: { home: 'index.html', data: 'data.html', body: 'body.html', trust: 'trust.html', work: 'work.html' }
  },

  en: {
    meta: {
      title: 'Droplet Vertex · Data infrastructure for the humanoid buildout',
      desc: 'First-person human action data for robot learning: stereo video, 3D hand and head motion, task and outcome, with provenance you can verify. A Droplet Labs company.'
    },
    nav: { home: 'Home', data: 'Data', body: 'Any body', trust: 'Trust', work: 'Work with us', parent: 'Droplet Labs', lang: '中文', menu: 'Menu', close: 'Close', next: 'Next' },

    /* one entry per sub-page: menu, page header, home index row, footer map */
    pages: {
      data: {
        n: '01', name: 'Data', note: 'What one recording holds',
        title: 'Inside one recording',
        lede: 'Stereo video, head and hand motion, task and outcome. Every channel on one clock, delivered training-ready.',
        line: 'One episode, every channel on one clock',
        stat: 'Stereo · 6DoF head · 2 × 26 joints',
        subs: [
          { id: 'episode', t: 'One episode', d: 'Scrub a real-format recording' },
          { id: 'spec', t: 'Spec', d: 'What ships in every pack' },
          { id: 'diversity', t: 'Coverage', d: 'Tasks × scenes × objects' }
        ]
      },
      body: {
        n: '02', name: 'Any body', note: 'One capture, any robot',
        title: 'Human motion,<br>any robot',
        lede: 'Captured in a robot-neutral frame. You map it to your hardware, and map it again whenever you improve.',
        line: 'Record once. Retarget to any body',
        stat: 'Hand · gripper · arm',
        subs: [
          { id: 'retarget', t: 'Retargeting', d: 'One trajectory, four bodies' },
          { id: 'raw', t: 'Raw stays', d: 'Every past hour can be recomputed' }
        ]
      },
      trust: {
        n: '03', name: 'Trust', note: 'Quality and provenance',
        title: 'Data you can check',
        lede: 'Three quality gates before delivery. Signed consent and a content hash behind every clip.',
        line: 'Checked three times. Provable at the source',
        stat: '3 gates · 1 root a day',
        subs: [
          { id: 'quality', t: 'Quality gates', d: 'Three checks before delivery' },
          { id: 'provenance', t: 'Provenance', d: 'Consent, hashes, a daily root' }
        ]
      },
      work: {
        n: '04', name: 'Work with us', note: 'Tiers and contact',
        title: 'Three ways in',
        lede: 'Standard packs, commissioned capture, or grippers and touch. Each one starts with a conversation.',
        line: 'Standard packs, commissioned capture, touch',
        stat: 'L1 · L2 · L3',
        subs: [
          { id: 'tiers', t: 'Tiers', d: 'Standard, commissioned, touch' },
          { id: 'contact', t: 'Get in touch', d: 'Pilots, samples, investors' }
        ]
      }
    },

    hero: {
      kicker: 'Data infrastructure for the humanoid buildout',
      title: ['Every robot', 'learns from', 'a human hand'],
      sub: 'Droplet Vertex records how people really do things, in real homes and workplaces. Delivered training-ready, with provenance you can verify.',
      cta1: 'Work with us',
      cta2: 'The data',
      drag: 'Drag to orbit',
      fig: 'Fig. 00 · Live capture, third-person view'
    },

    thesis: {
      label: 'Thesis',
      title: 'Pixels are everywhere<br>Action is scarce',
      body: 'The internet is full of seeing. Robots need doing: where a hand moves, when it closes, what it touches. That is what we capture.',
      a: 'Seeing', aNote: 'video, abundant',
      b: 'Doing', bNote: 'motion and contact, scarce',
      fig: 'Fig. 01 · Every grey point is a frame of video. The bright ones carry action.'
    },

    home: {
      deliverLabel: 'What we deliver',
      contactLabel: 'Work with us',
      contactTitle: 'Start with a conversation',
      more: 'The three tiers'
    },

    episode: {
      label: 'One episode',
      title: 'One episode<br>Every channel on one clock',
      body: 'Stereo video from the wearer’s eyes, head pose in six degrees of freedom, 26 joints per hand, a validity flag on every frame, the task in plain English, and how it ended. Metric, gravity-aligned, synchronised.',
      play: 'Play', pause: 'Pause', scrub: 'Drag the timeline',
      camL: 'Cam L', camR: 'Cam R',
      fig: 'Fig. 02 · One recorded episode, first-person stereo and all tracks',
      tracks: {
        task: 'Task', step: 'Steps', contact: 'Contact', valid: 'Tracking valid',
        wrist: 'Wrist R · xyz', head: 'Head · 6DoF', joints: 'Joints · 2 × 26', outcome: 'Outcome', proof: 'Proof'
      },
      steps: ['idle', 'reach', 'grasp', 'lift', 'carry', 'place', 'release', 'return'],
      success: 'Success',
      specLabel: 'Spec',
      specHead: 'What ships in every pack',
      specTitle: 'Standard pack · spec',
      spec: [
        ['Video', 'Stereo RGB, 30 fps, per-device calibration'],
        ['Head', '6-DoF pose, metres, gravity-aligned'],
        ['Hands', '2 × 26 joints (OpenXR), 21-point export'],
        ['Validity', 'One flag per hand, per frame'],
        ['Language', 'One-line task in English'],
        ['Segments', 'Start, end, success or failure'],
        ['Metadata', 'Scene, anonymous contributor, body size'],
        ['Provenance', 'Consent ID, SHA-256, timestamp'],
        ['Formats', 'LeRobot · RLDS · HDF5']
      ]
    },

    diversity: {
      label: 'Coverage',
      title: 'Hours are the unit<br>Diversity is the product',
      body: 'A thousand hours in one kitchen teaches a model one kitchen. We plan capture as a matrix of tasks, scenes and objects, cap repetition, and keep the failures, labelled.',
      modeA: '1,000 h · one kitchen',
      modeB: '1,000 h · two hundred homes',
      axes: ['Task', 'Scene', 'Object'],
      cells: 'cells covered',
      same: 'Same hours',
      fig: 'Fig. 03 · Each point is an episode in task × scene × object space'
    },

    body: {
      label: 'Retargeting',
      title: 'Record once<br>Retarget to any body',
      body: 'We capture people in a robot-neutral frame and stop there. Five fingers, two jaws or a full arm: you map the data to your robot with your own kinematics.',
      rawLabel: 'Raw stays',
      rawTitle: 'Raw stereo is kept<br>Every hour gets better',
      raw: 'As hand reconstruction improves, every past hour can be recomputed from the original video, and gets better with it.',
      modes: [
        { k: 'human', name: 'Human', note: 'Source: 26 keypoints per hand, metric' },
        { k: 'dex', name: 'Dexterous hand', note: 'Keypoints → your hand’s joint angles' },
        { k: 'grip', name: 'Parallel gripper', note: 'Wrist pose + thumb–index gap → jaw width' },
        { k: 'arm', name: 'Arm + gripper', note: 'Wrist pose → inverse kinematics on your arm' }
      ],
      fig: 'Fig. 04 · One human trajectory, three robot bodies'
    },

    quality: {
      label: 'Quality gates',
      title: 'Checked three times<br>before it reaches you',
      body: 'A fixed, trained team with a lead on site, not an anonymous crowd. The cheapest fix is the one made while the take is still live.',
      gates: [
        { n: '01', name: 'On the take', note: 'Hands in view, tracking, light. Redo on the spot.' },
        { n: '02', name: 'Same day', note: 'Automated QC on every clip. Results back by morning.' },
        { n: '03', name: 'Before delivery', note: 'Human audit against your written acceptance spec.' }
      ],
      out: 'Accepted',
      retake: 'retake',
      fig: 'Fig. 05 · Clips flowing through three quality gates'
    },

    proof: {
      label: 'Provenance',
      title: 'Every clip can prove where it came from',
      body: 'Signed consent behind every contributor and every site. A content hash for every clip on the day it is recorded. A daily root anchored to a public blockchain.',
      leaf: 'clip', root: 'daily root', anchor: 'Anchored to a public chain',
      linesTitle: 'Three lines we do not cross',
      lines: [
        'Contributors know their data trains robots.',
        'Pay is above the local minimum wage.',
        'Anyone can stop, at any time, without penalty.'
      ],
      gcp: 'Our data protocol borrows its skeleton from clinical-trial practice (ICH E6 GCP): task protocols, informed consent, source verification, audit trails, deviation logs.',
      fig: 'Fig. 06 · A day of clips, hashed into one anchored root'
    },

    work: {
      tiersLabel: 'Tiers',
      tiers: [
        { n: 'L1', name: 'Standard packs', note: 'Multi-task, multi-scene action data with full provenance.', term: 'Non-exclusive' },
        { n: 'L2', name: 'Commissioned capture', note: 'Your tasks, your scenes, your acceptance spec. Starts with a paid pilot.', term: 'Exclusive' },
        { n: 'L3', name: 'Grippers & touch', note: 'Handheld-gripper and tactile capture, on the sensor your robot uses.', term: 'On request' }
      ],
      doorsTitle: 'Who are you?',
      doors: [
        { who: 'Robotics companies', act: 'Start a pilot', subject: 'Pilot capture · Droplet Vertex' },
        { who: 'Research labs', act: 'Request sample data', subject: 'Sample data · Droplet Vertex' },
        { who: 'Investors', act: 'Talk to the founders', subject: 'Investor intro · Droplet Vertex' }
      ],
      mail: 'Or write to us directly'
    },

    foot: {
      company: 'Droplet Vertex is a Droplet Labs company.',
      visit: 'dropletlabs.xyz',
      top: 'Back to top',
      rights: '© 2026 Droplet Labs. All rights reserved.'
    },

    hud: {
      rec: 'REC', ep: 'EP', frame: 'FRAME', task: 'TASK', contact: 'CONTACT', valid: 'VALID',
      objects: ['mug', 'bottle', 'box'],
      taskText: 'Move the {o} to the rack.'
    }
  },

  zh: {
    meta: {
      title: 'Droplet Vertex · 人形机器人时代的数据基础设施',
      desc: '面向机器人学习的第一视角人类动作数据：双目视频、手与头的三维轨迹、任务与结果，来源可验证。Droplet Labs 旗下公司。'
    },
    nav: { home: '首页', data: '数据', body: '跨机型', trust: '可信', work: '合作', parent: 'Droplet Labs', lang: 'EN', menu: '菜单', close: '关闭', next: '下一页' },

    pages: {
      data: {
        n: '01', name: '数据', note: '一段数据里有什么',
        title: '一段数据里有什么',
        lede: '双目视频、头和手的运动、任务与结果，全部共用一个时钟，交付即可训练。',
        line: '一段数据，所有通道同一个时钟',
        stat: '双目 · 头部 6DoF · 2 × 26 关节',
        subs: [
          { id: 'episode', t: '一段数据', d: '拖动查看一段真实格式的数据' },
          { id: 'spec', t: '数据规格', d: '每个数据包都包含什么' },
          { id: 'diversity', t: '场景覆盖', d: '任务 × 场景 × 物体' }
        ]
      },
      body: {
        n: '02', name: '跨机型', note: '一次采集，适配任何机器人',
        title: '人的动作，<br>任何机器人都能用',
        lede: '在中立坐标系里记录，由你换算到自己的硬件上；算法改进了，随时可以重算。',
        line: '录一次，适配任何机器人',
        stat: '灵巧手 · 夹爪 · 机械臂',
        subs: [
          { id: 'retarget', t: '重定向', d: '同一条轨迹，四种身体' },
          { id: 'raw', t: '原始数据', d: '过去的每一小时都能重算' }
        ]
      },
      trust: {
        n: '03', name: '可信', note: '质量与来源',
        title: '可以核查的数据',
        lede: '交付前三道质检。每段数据背后，都有签字的同意书和内容哈希。',
        line: '检查三遍，来源可证',
        stat: '3 道质检 · 每天 1 个哈希根',
        subs: [
          { id: 'quality', t: '质量关卡', d: '交付前的三道检查' },
          { id: 'provenance', t: '来源证明', d: '同意书、哈希与每日存证' }
        ]
      },
      work: {
        n: '04', name: '合作', note: '合作方式与联系',
        title: '三种合作方式',
        lede: '标准数据包、定制采集，或夹爪与触觉数据。每一种都从一次交流开始。',
        line: '标准数据包、定制采集、触觉数据',
        stat: 'L1 · L2 · L3',
        subs: [
          { id: 'tiers', t: '合作层级', d: '标准、定制、触觉' },
          { id: 'contact', t: '联系我们', d: '试采、样本、投资' }
        ]
      }
    },

    hero: {
      kicker: '人形机器人时代的数据基础设施',
      title: ['每一台机器人，', '都向人的', '双手学习'],
      sub: 'Droplet Vertex 在真实的家庭和工作场所，记录人如何做事。交付即可训练，来源可以验证。',
      cta1: '合作洽谈',
      cta2: '数据概览',
      drag: '拖动旋转视角',
      fig: '图 00 · 实时采集，第三人称视角'
    },

    thesis: {
      label: '核心判断',
      title: '画面到处都是，<br>动作极其稀缺',
      body: '互联网上满是“看到”，机器人缺的是“做出”：手往哪里动，何时合拢，碰到了什么。我们采集的正是这一部分。',
      a: '看到', aNote: '视频，充裕',
      b: '做出', bNote: '动作与接触，稀缺',
      fig: '图 01 · 每个灰点是一帧视频，亮点才带着动作。'
    },

    home: {
      deliverLabel: '我们交付什么',
      contactLabel: '合作',
      contactTitle: '从一次交流开始',
      more: '三种合作方式'
    },

    episode: {
      label: '一段数据',
      title: '一段数据，<br>所有通道同一个时钟',
      body: '采集者双眼位置的双目视频，头部六自由度位姿，每只手 26 个关节，逐帧的追踪有效标记，用英文写明的任务，以及最后的成败。米制单位，重力对齐，时间同步。',
      play: '播放', pause: '暂停', scrub: '拖动时间轴',
      camL: '左目', camR: '右目',
      fig: '图 02 · 一段真实结构的数据：第一视角双目画面与全部轨道',
      tracks: {
        task: '任务', step: '步骤', contact: '接触', valid: '追踪有效',
        wrist: '右手腕 · xyz', head: '头部 · 6DoF', joints: '关节 · 2 × 26', outcome: '结果', proof: '来源'
      },
      steps: ['静止', '伸手', '抓取', '抬起', '搬运', '放下', '松手', '收回'],
      success: '成功',
      specLabel: '数据规格',
      specHead: '每个数据包都包含这些',
      specTitle: '标准数据包 · 规格',
      spec: [
        ['视频', '双目彩色，30 帧/秒，每台设备单独标定'],
        ['头部', '六自由度位姿，米制，重力对齐'],
        ['双手', '2 × 26 个关节（OpenXR），可导出 21 点格式'],
        ['有效标记', '每只手、每一帧一个标记'],
        ['任务文字', '一句英文任务描述'],
        ['片段', '开始、结束、成功或失败'],
        ['元数据', '场景、匿名采集员编号、身体尺寸'],
        ['来源证明', '同意书编号、SHA-256、时间戳'],
        ['格式', 'LeRobot · RLDS · HDF5']
      ]
    },

    diversity: {
      label: '场景覆盖',
      title: '小时只是计量单位，<br>多样性才是产品',
      body: '在同一个厨房录一千小时，模型只学会这一个厨房。我们按“任务 × 场景 × 物体”的矩阵排产，限制重复次数，失败的样本也保留并标注。',
      modeA: '1,000 小时 · 一个厨房',
      modeB: '1,000 小时 · 两百个家庭',
      axes: ['任务', '场景', '物体'],
      cells: '个组合被覆盖',
      same: '同样的小时数',
      fig: '图 03 · 每个点是一段数据，分布在任务 × 场景 × 物体的空间里'
    },

    body: {
      label: '重定向',
      title: '录一次，<br>适配任何机器人',
      body: '我们在不属于任何机器人的中立坐标系里记录人的动作，然后停在这里。五指灵巧手、二指夹爪还是整条机械臂，由你用自己的运动学模型换算。',
      rawLabel: '原始数据',
      rawTitle: '原始双目画面永久保留，<br>每一小时都会变得更好',
      raw: '手部重建算法每进步一次，过去的每一小时都能从原始视频重算，并随之变得更好。',
      modes: [
        { k: 'human', name: '人手', note: '源数据：每只手 26 个关键点，米制' },
        { k: 'dex', name: '灵巧手', note: '关键点 → 你的机器人手的关节角' },
        { k: 'grip', name: '平行夹爪', note: '手腕位姿 + 拇指与食指间距 → 夹爪开合' },
        { k: 'arm', name: '机械臂 + 夹爪', note: '手腕位姿 → 在你的机械臂上做逆运动学' }
      ],
      fig: '图 04 · 同一条人手轨迹，三种机器人身体'
    },

    quality: {
      label: '质量关卡',
      title: '交到你手上之前，<br>检查三遍',
      body: '固定、受过训练、有组长在现场管理的团队，而不是匿名众包。最便宜的修正，是在录制当下就完成的修正。',
      gates: [
        { n: '01', name: '录制当下', note: '手是否在画面内、追踪是否有效、光线是否足够，不合格当场重录。' },
        { n: '02', name: '当天', note: '每一段数据都跑自动质检，第二天早上反馈结果。' },
        { n: '03', name: '交付前', note: '按你的书面验收规格人工抽检。' }
      ],
      out: '合格',
      retake: '重录',
      fig: '图 05 · 数据片段依次通过三道质检关'
    },

    proof: {
      label: '来源证明',
      title: '每一段数据，<br>都能证明自己从哪里来',
      body: '每位采集员、每个场地都有签字的同意书。每段数据在采集当天生成内容哈希。每天的哈希根写入公链存证。',
      leaf: '片段', root: '当日哈希根', anchor: '写入公链存证',
      linesTitle: '我们不越过的三条线',
      lines: [
        '采集员清楚知道这些数据用于训练机器人。',
        '报酬高于当地最低工资。',
        '任何人都可以随时退出，不受任何惩罚。'
      ],
      gcp: '我们的数据规范借用了临床试验质量规范（ICH E6 GCP）的骨架：任务方案、知情同意、原始数据核查、审计轨迹、偏离记录。',
      fig: '图 06 · 一天的数据片段，哈希汇成一个存证的根'
    },

    work: {
      tiersLabel: '合作层级',
      tiers: [
        { n: 'L1', name: '标准数据包', note: '多任务、多场景的动作数据，附完整来源证明。', term: '非独占' },
        { n: 'L2', name: '定制采集', note: '按你的任务、场景和验收规格采集，从一次付费试采开始。', term: '独占' },
        { n: 'L3', name: '夹爪与触觉', note: '手持夹爪与触觉数据，使用你机器人上的同款传感器。', term: '按需' }
      ],
      doorsTitle: '你是？',
      doors: [
        { who: '机器人公司', act: '开始试采', subject: 'Pilot capture · Droplet Vertex' },
        { who: '研究院与实验室', act: '索取样本数据', subject: 'Sample data · Droplet Vertex' },
        { who: '投资人', act: '与创始团队交流', subject: 'Investor intro · Droplet Vertex' }
      ],
      mail: '或直接写信给我们'
    },

    foot: {
      company: 'Droplet Vertex 是 Droplet Labs 旗下公司。',
      visit: 'dropletlabs.xyz',
      top: '返回顶部',
      rights: '© 2026 Droplet Labs 保留所有权利。'
    },

    hud: {
      rec: 'REC', ep: 'EP', frame: 'FRAME', task: 'TASK', contact: 'CONTACT', valid: 'VALID',
      objects: ['mug', 'bottle', 'box'],
      taskText: 'Move the {o} to the rack.'
    }
  }
};
