/* All copy for the Vertex site. English and Chinese use the same keys.
   Edit words here only. */
window.VX_CONTENT = {
  site: {
    email: 'support@dropletlabs.xyz',
    parent: 'https://dropletlabs.xyz',
    hrefs: { home: 'index.html', why: 'index.html', data: 'data.html', body: 'body.html', trust: 'trust.html', work: 'work.html' },
    menu: ['why', 'data', 'body', 'trust'],
    order: ['data', 'body', 'trust']
  },

  /* ============================== ENGLISH ============================== */
  en: {
    meta: {
      title: 'Vertex · Custom training data for robotics',
      desc: 'Vertex produces custom training data for robotics companies and research labs, with access to film-grade studios worldwide, a global manufacturer network and capture lines built per project.'
    },
    nav: { lang: '中文', cta: 'Submit a brief', menu: 'Menu', close: 'Close', next: 'Next' },
    note: 'Rendered illustration',

    pages: {
      why: {
        name: 'Capabilities',
        subs: [
          { id: 'studio', t: 'Film-grade studios' },
          { id: 'network', t: 'Manufacturer network' },
          { id: 'line', t: 'Capture lines per project' }
        ]
      },
      data: {
        name: 'Data services', line: 'Video, depth and motion captured together, in a format defined for your training pipeline',
        title: 'Data services',
        lede: 'One demonstration produces several kinds of synchronised data. The combination, annotation and delivery format are set by the project specification.',
        subs: [
          { id: 'layers', t: 'Data modalities' },
          { id: 'coverage', t: 'Capture conditions' },
          { id: 'spec', t: 'Project specification' }
        ]
      },
      body: {
        name: 'Robots', line: 'For dexterous hands and grippers, robot arms and humanoids',
        title: 'Data for your robot',
        lede: 'The capture plan follows the degrees of freedom and end effector of the target robot. Sensor placement and motion mapping are designed to match.',
        subs: [
          { id: 'lineup', t: 'Target robots' },
          { id: 'signals', t: 'Recorded signals' },
          { id: 'models', t: 'World models and evaluation' }
        ]
      },
      trust: {
        name: 'Quality and compliance', line: 'Written acceptance criteria, with traceable sources and permissions',
        title: 'Quality and compliance',
        lede: 'Acceptance criteria are confirmed in writing before capture begins. Every later check refers to the same document.',
        subs: [
          { id: 'quality', t: 'Quality control' },
          { id: 'verdict', t: 'Data acceptance' },
          { id: 'rights', t: 'Consent and licensing' }
        ]
      },
      work: {
        name: 'Submit a brief', line: 'Tell us where the robot has difficulty',
        title: 'Submit a project brief',
        lede: 'One sentence is enough to start. Every other item is optional.',
        subs: []
      }
    },

    hero: {
      title: ['Custom training', 'data for robotics'],
      sub: 'Vertex plans each capture around your robot and its working environment. People demonstrate the task, and the data is delivered against agreed acceptance criteria.',
      cta1: 'Submit a brief', cta2: 'Capabilities',
      who: ['Human demonstration', 'Robot execution']
    },
    studio: {
      title: 'Film-grade studios',
      body: 'With access to film-grade studios worldwide, lighting, camera position and set are arranged for the task. Changing one condition at a time allows each to be trained and evaluated separately.',
      sets: ['Assembly', 'Kitchen', 'Warehouse']
    },
    network: {
      title: 'Global manufacturer network',
      body: 'Our network of manufacturers worldwide allows each task to be matched with a suitable production environment and skilled workers. Site access, confidentiality and data use are confirmed before capture.'
    },
    line: {
      title: 'Capture lines built per project',
      body: 'Operators, equipment and sites are assembled quickly around each project. A small batch validates the plan before volume increases, and the line is adjusted when the task changes.'
    },
    services: { title: 'Services' },
    vision: {
      title: 'An on-demand data factory for physical AI',
      body: [
        'Progress in robotics and world models depends on data about physical interaction, and very little of it can be found online. We want research teams to be able to define the task, the environment and the conditions they need, and have the data produced to that specification.',
        'Capture specifications, set designs and inspection tools proven in one project carry over to the next. Client data is used only as the contract allows.'
      ],
      link: 'About Droplet Labs'
    },
    contact: {
      title: 'Submit a project brief',
      body: 'Tell us where the robot has difficulty. One sentence is enough to start, and the scope and form of cooperation are flexible.',
      cta: 'Submit a brief', other: 'Partnership and investment enquiries'
    },

    layers: {
      items: [
        ['RGB video', 'First-person, fixed or multi-camera'],
        ['Depth', 'Distance from the camera to every point'],
        ['Instance masks', 'Hands and objects separated in each frame'],
        ['Hand pose', 'Joint positions and motion path']
      ],
      note: 'Four kinds of data from the same moment, rendered illustration. The modalities of a project depend on the task and equipment'
    },
    coverage: {
      title: 'Capture conditions',
      body: 'The range of environments, lighting and objects is agreed before capture. If a robot is unreliable in low light, for example, demonstrations can be added for that condition alone, which limits near-identical data.',
      cols: ['Two-point lighting', 'Single warm light', 'Low light'],
      rows: ['Assembly', 'Kitchen', 'Warehouse']
    },
    spec: {
      title: 'Project specification',
      body: 'Each item is defined for the task and the target robot.',
      rows: [
        ['Operators', 'Selected for the skills and experience the task requires'],
        ['Task', 'Single actions, continuous processes or long-horizon tasks'],
        ['Environment', 'Studio sets or operating sites, with objects specified by the client'],
        ['Viewpoint', 'First person, fixed, or synchronised multi-camera'],
        ['Annotation', 'Action phases, outcomes and causes of failure, or client-defined fields'],
        ['Clip record', 'One identifier links the video, annotations, timestamps and inspection record of each clip'],
        ['Delivery format', 'Defined for the client’s data loader and verified before volume capture']
      ]
    },

    lineup: {
      items: [
        ['Human demonstration', 'An operator performs the task'],
        ['Dexterous hand', 'Focus on finger contact and fine motion'],
        ['Arm with gripper', 'Focus on grip width and approach direction'],
        ['Humanoid', 'Focus on two-arm coordination and handover']
      ],
      note: 'One demonstration and the corresponding motion of each robot, rendered illustration'
    },
    signals: {
      title: 'From demonstration to robot motion',
      body: 'The person performing the task and the robot learning it have different bodies. Which signals are recorded and which are derived is settled before capture.',
      rows: [
        ['Recorded', 'Video from the agreed viewpoints and the motion of the hands, with depth and other modalities where required'],
        ['Derived by mapping', 'Tool pose, gripper opening or finger joint angles of the target robot'],
        ['Assessed separately', 'Robot joint states, control commands and force readings, which require the robot itself or dedicated equipment']
      ]
    },
    models: {
      title: 'World models and evaluation',
      body: 'Synchronised multi-camera recordings under controlled conditions are also suitable for training world models and for comparative evaluation of policy models.',
      views: ['First person', 'Fixed', 'Side', 'Overhead']
    },

    quality: {
      items: [
        ['During capture', 'Hands and objects must be in view and all cameras synchronised. Takes that fail are recorded again on site.'],
        ['After capture', 'Files are opened and timestamps compared, then action phases and outcomes are checked against the video.'],
        ['Before delivery', 'The batch is reviewed against the acceptance criteria, including coverage of the agreed conditions.']
      ],
      note: 'Take review, where crossed-out takes are recorded again. Rendered illustration'
    },
    verdict: {
      title: 'Outcome and data quality are judged separately',
      body: 'A failed attempt can still be valid training data. How each case is handled follows the acceptance criteria.',
      rows: [
        ['Failed attempt, complete record', 'Kept when the project requires it, with the cause of failure and the recovery annotated'],
        ['Successful attempt, contact hidden from view', 'Rejected and recorded again, because the key moment cannot be annotated']
      ]
    },
    rights: {
      title: 'Consent and licensing',
      body: 'The source of the data and the permission to use it can be traced for every project.',
      rows: [
        ['Participants', 'Written, informed consent covering how the data will be used'],
        ['Sites', 'Written permission from the site owner, including the scope of confidentiality'],
        ['Contract', 'Scope of use, exclusivity and retention period'],
        ['Rejected data', 'Handling agreed before the project starts']
      ]
    },

    form: {
      ask: 'Where does the robot have difficulty?',
      hint: 'For example, a two-finger gripper often misses transparent bottles under strong reflections',
      rows: [
        { name: 'Robot', opts: ['Humanoid', 'Single arm', 'Dual arm', 'Other', 'Not sure'] },
        { name: 'End effector', opts: ['Gripper', 'Dexterous hand', 'Other', 'Not sure'] },
        { name: 'Task', opts: ['Pick and place', 'Assembly', 'Tool use', 'Sorting and packing', 'Household tasks', 'Other'] },
        { name: 'Environment', opts: ['Studio', 'Factory', 'Warehouse', 'Home', 'Other'] },
        { name: 'Viewpoint', opts: ['First person', 'Fixed', 'Wrist', 'Multi-camera', 'Not sure'] },
        { name: 'Modalities', opts: ['RGB video', 'Depth', 'Hand pose', 'Contact', 'Language annotation', 'Not sure'] },
        { name: 'Intended use', opts: ['Policy training', 'World models', 'Evaluation', 'Other'] }
      ],
      cta: 'Create email draft', copy: 'Copy brief', copied: 'Copied', subject: 'Project brief',
      extra: 'Volume, target date and confidentiality requirements (optional):',
      paste: 'The brief has been copied. Please paste it here.',
      long: 'The brief is too long for an automatic draft. It has been copied, so please paste it into the email.',
      failed: 'The brief could not be copied. Please select the text above and copy it manually.',
      how: 'The draft opens in your email application and is sent by you. Without one, copy the brief and send it to',
      safe: 'Confidential material is not needed for first contact.'
    },
    foot: { company: 'Vertex is operated by Droplet Labs', rights: '© 2026 Droplet Labs. All rights reserved.', invest: 'Partnership and investment' }
  },

  /* ============================== 中文 ============================== */
  zh: {
    meta: {
      title: 'Vertex · 机器人训练数据定制服务',
      desc: 'Vertex 为机器人公司和研究机构定制训练数据，对接全球影视制作级摄影棚与制造商网络，按项目组建采集产线。'
    },
    nav: { lang: 'English', cta: '提交需求', menu: '菜单', close: '关闭', next: '下一页' },
    note: '画面为渲染示意',

    pages: {
      why: {
        name: '采集能力',
        subs: [
          { id: 'studio', t: '影视制作级摄影棚' },
          { id: 'network', t: '全球制造商网络' },
          { id: 'line', t: '按项目组建产线' }
        ]
      },
      data: {
        name: '数据服务', line: '视频、深度与动作同步采集，格式按客户的训练流程定义',
        title: '数据服务',
        lede: '一次示范可同步产出多种数据，具体组合、标注内容与交付格式由项目规格确定。',
        subs: [
          { id: 'layers', t: '数据模态' },
          { id: 'coverage', t: '采集条件' },
          { id: 'spec', t: '项目规格' }
        ]
      },
      body: {
        name: '机器人适配', line: '适用于灵巧手与夹爪，以及机械臂和人形机器人',
        title: '适配目标机器人',
        lede: '采集方案以目标机器人的自由度和末端执行器为依据，传感器布置与动作映射方式随之确定。',
        subs: [
          { id: 'lineup', t: '目标机器人' },
          { id: 'signals', t: '记录信号' },
          { id: 'models', t: '世界模型与评测' }
        ]
      },
      trust: {
        name: '质量与合规', line: '验收标准书面确认，数据来源与授权可追溯',
        title: '质量与合规',
        lede: '验收标准在采集开始前以书面形式确认，后续各环节的检查均以此为依据。',
        subs: [
          { id: 'quality', t: '质量控制' },
          { id: 'verdict', t: '数据判定' },
          { id: 'rights', t: '知情同意与授权' }
        ]
      },
      work: {
        name: '提交需求', line: '说明机器人在哪一步遇到困难',
        title: '提交项目需求',
        lede: '一句话即可开始沟通，其余各项均为选填。',
        subs: []
      }
    },

    hero: {
      title: ['机器人训练数据', '定制与生产'],
      sub: 'Vertex 根据目标机器人与作业环境设计采集方案，由真人完成任务示范，并按约定的验收标准交付训练数据。',
      cta1: '提交需求', cta2: '采集能力',
      who: ['真人示范', '机器人执行']
    },
    studio: {
      title: '影视制作级摄影棚',
      body: '对接全球影视制作级摄影棚，光照、机位与布景按任务设定。每次只改变一项条件，便于有针对性地训练和评测。',
      sets: ['装配工位', '厨房', '仓储']
    },
    network: {
      title: '全球制造商网络',
      body: '依托全球制造商网络，按工序匹配合适的生产环境与熟练工人。场地许可、保密范围与数据用途在采集前逐项确认。'
    },
    line: {
      title: '按项目组建采集产线',
      body: '人员、设备与场地围绕项目快速组建。先以小批量验证方案，再扩大采集规模，任务变更时产线随之调整。'
    },
    services: { title: '服务内容' },
    vision: {
      title: '面向物理智能的按需数据工厂',
      body: [
        '机器人与世界模型的进展依赖物理交互数据，而这类数据很难从互联网获得。我们希望研发团队可以自行定义任务、环境与变化条件，由数据工厂按规格生产。',
        '在一个项目中得到验证的采集规格、布景方案与质检工具，可以用于后续项目。客户数据仅按合同约定使用。'
      ],
      link: '了解 Droplet Labs'
    },
    contact: {
      title: '提交项目需求',
      body: '说明机器人在哪一步遇到困难，一句话即可开始沟通。合作范围与方式可灵活确定。',
      cta: '提交需求', other: '合作与投资咨询'
    },

    layers: {
      items: [
        ['RGB 视频', '第一人称、固定机位或多机位'],
        ['深度', '画面中各点到相机的距离'],
        ['实例分割', '逐帧区分手部与物体'],
        ['手部位姿', '关节位置与运动轨迹']
      ],
      note: '同一时刻的四种数据，画面为渲染示意。项目模态根据任务与设备条件确定'
    },
    coverage: {
      title: '采集条件',
      body: '环境、光照与物品的变化范围在采集前确定。例如机器人在低照度下表现不稳定，可以只针对这一条件补充示范，减少相近数据的重复采集。',
      cols: ['双侧布光', '单侧暖光', '低照度'],
      rows: ['装配工位', '厨房', '仓储']
    },
    spec: {
      title: '项目规格',
      body: '以下各项均根据任务与目标机器人定义。',
      rows: [
        ['采集人员', '按任务所需的技能与经验筛选'],
        ['任务', '单个动作、连续工序或长时序任务'],
        ['环境', '摄影棚布景或实际作业现场，物品可由客户指定'],
        ['视角', '第一人称、固定机位或多机位同步'],
        ['标注', '动作阶段、任务结果与失败原因，或客户自定义字段'],
        ['片段记录', '以统一编号关联视频、标注、时间戳与质检记录'],
        ['交付格式', '按客户的读取流程定义，批量采集前先行验证']
      ]
    },

    lineup: {
      items: [
        ['真人示范', '由采集人员完成任务'],
        ['五指灵巧手', '侧重手指接触与精细动作'],
        ['机械臂与夹爪', '侧重夹持宽度与接近方向'],
        ['人形机器人', '侧重双臂配合与物品交接']
      ],
      note: '同一次示范与各类机器人的对应动作，画面为渲染示意'
    },
    signals: {
      title: '从真人示范到机器人动作',
      body: '示范由真人完成，执行者是机器人，两者的结构不同。采集前先明确哪些信号直接记录，哪些通过映射得到。',
      rows: [
        ['直接记录', '约定视角的视频与手部动作，可按需增加深度等模态'],
        ['映射得到', '目标机器人的末端位姿、夹爪开合或手指关节角度'],
        ['单独评估', '机器人关节状态、控制指令与力觉读数，需使用实机或专用设备']
      ]
    },
    models: {
      title: '世界模型与评测',
      body: '多机位同步且条件受控的数据，也适用于世界模型训练和策略模型的对比评测。',
      views: ['第一人称', '固定机位', '侧面', '俯视']
    },

    quality: {
      items: [
        ['采集中', '检查手部与物体是否完整可见、各机位是否同步，不合格的片段当场重录。'],
        ['采集后', '读取文件并核对时间戳，再对照视频检查动作阶段与结果标注。'],
        ['交付前', '对照验收标准复核整批数据，确认约定的采集条件均已覆盖。']
      ],
      note: '片段审核示意，划去的片段须重新录制，画面为渲染'
    },
    verdict: {
      title: '动作结果与数据质量分别判定',
      body: '失败的动作同样可以是合格的训练数据，具体处理方式以验收标准为准。',
      rows: [
        ['动作失败，记录完整', '项目需要时予以保留，并标注失败原因与恢复过程'],
        ['动作成功，接触被遮挡', '关键画面无法标注，判定为不合格并重新录制']
      ]
    },
    rights: {
      title: '知情同意与授权',
      body: '每个项目的数据来源与使用授权均可追溯。',
      rows: [
        ['参与者', '在知情的前提下书面同意数据用途'],
        ['场地', '由场地方书面许可拍摄及使用，并确认保密范围'],
        ['合同', '约定使用范围、独占条件与保存期限'],
        ['不合格数据', '处理方式在项目开始前约定']
      ]
    },

    form: {
      ask: '机器人在哪一步遇到困难？',
      hint: '例如：两指夹爪在强反光下抓取透明瓶体时经常抓空',
      rows: [
        { name: '机器人', opts: ['人形机器人', '单臂', '双臂', '其他', '不确定'] },
        { name: '末端执行器', opts: ['夹爪', '灵巧手', '其他', '不确定'] },
        { name: '任务', opts: ['抓取与放置', '装配', '工具使用', '分拣与包装', '家务操作', '其他'] },
        { name: '环境', opts: ['摄影棚', '工厂', '仓储', '居家', '其他'] },
        { name: '视角', opts: ['第一人称', '固定机位', '腕部', '多机位', '不确定'] },
        { name: '模态', opts: ['RGB 视频', '深度', '手部位姿', '接触信息', '语言标注', '不确定'] },
        { name: '数据用途', opts: ['策略模型训练', '世界模型', '评测', '其他'] }
      ],
      cta: '生成邮件草稿', copy: '复制需求', copied: '已复制', subject: '项目需求',
      extra: '规模、期望日期与保密要求（选填）：',
      paste: '需求内容已复制，请在此处粘贴。',
      long: '需求内容较长，无法自动填入草稿。内容已复制，请粘贴到邮件中。',
      failed: '未能复制，请手动选择上方文字并复制。',
      how: '草稿在邮件软件中打开，确认后自行发送。没有邮件软件时，可复制需求并发送至',
      safe: '首次联系无需提供保密资料。'
    },
    foot: { company: 'Vertex 由 Droplet Labs 运营', rights: '© 2026 Droplet Labs 保留所有权利', invest: '合作与投资咨询' }
  }
};
