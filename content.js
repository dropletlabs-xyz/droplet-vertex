/* All copy for the Vertex site. English and Chinese use the same keys.
   Edit words here only. <br> is allowed in fields named "title". */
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
      desc: 'Vertex produces custom training data for robotics companies and research labs, using film-grade studios, a global manufacturer network and capture lines built per project.'
    },
    nav: { lang: '中文', cta: 'Submit a brief', menu: 'Menu', close: 'Close', home: 'Home', next: 'Next' },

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
        name: 'Data services', line: 'Capture conditions, modalities and annotation are defined per project',
        title: 'Data services',
        lede: 'Capture conditions, modalities and annotation guidelines are defined for each project. Delivery follows the format your training pipeline already uses.',
        subs: [
          { id: 'layers', t: 'Data modalities' },
          { id: 'spec', t: 'Project specification' },
          { id: 'coverage', t: 'Condition coverage' }
        ]
      },
      body: {
        name: 'Embodiments', line: 'Dexterous hands and grippers, robot arms and humanoids',
        title: 'Embodiments',
        lede: 'The capture plan is based on the degrees of freedom and end effector of the target robot. Workspace and sensor placement are part of the same design.',
        subs: [
          { id: 'lineup-sec', t: 'Robots and end effectors' },
          { id: 'models', t: 'World models and evaluation' }
        ]
      },
      trust: {
        name: 'Quality and compliance', line: 'Written acceptance criteria, with traceable sources and permissions',
        title: 'Quality and<br>compliance',
        lede: 'Acceptance criteria are confirmed in writing before capture begins. Every later check refers to the same document.',
        subs: [
          { id: 'quality', t: 'Quality control' },
          { id: 'rights', t: 'Consent and licensing' }
        ]
      },
      work: {
        name: 'Submit a brief', line: 'Describe the task, the target robot and the intended use of the data',
        title: 'Submit a<br>project brief',
        lede: 'Select the items that apply. An email draft is generated from your selection and can be edited before sending.',
        subs: []
      }
    },

    hero: {
      title: ['Custom training data', 'for robotics'],
      sub: 'Vertex designs the capture plan around your task and robot, sets up a dedicated line, and delivers training data that meets your acceptance criteria.',
      cta1: 'Submit a brief', cta2: 'Capabilities'
    },
    studio: {
      title: 'Film-grade studios',
      body: 'Lighting, camera position and set are specified in advance and can be reproduced exactly. The same task can be captured under a series of controlled conditions for training and evaluation.',
      groups: [
        { k: 'set', name: 'Set', opts: [['line', 'Assembly'], ['kitchen', 'Kitchen'], ['depot', 'Warehouse']] },
        { k: 'light', name: 'Lighting', opts: [['both', 'Two-point'], ['warm', 'Single warm'], ['low', 'Low light']] },
        { k: 'cam', name: 'Camera', opts: [['wide', 'Wide'], ['close', 'Close'], ['ego', 'First person']] }
      ]
    },
    network: {
      title: 'Global manufacturer network',
      body: 'Data can be captured in the operating facilities of manufacturers worldwide. Demonstrations are performed by skilled workers and follow actual production processes.'
    },
    line: {
      title: 'Capture lines built per project',
      body: 'Operators, equipment and sites are configured for each project and reconfigured when requirements change. Capture volume can be raised or lowered as the project needs.'
    },
    services: { title: 'Services' },
    contact: {
      title: 'Submit a project brief',
      body: 'Describe the task, the target robot and the intended use of the data. The scope and form of cooperation are set for each project.',
      cta: 'Submit a brief', other: 'Partnership and investment enquiries'
    },

    layers: {
      title: 'Data modalities',
      body: 'A single capture can produce several time-synchronised modalities. The combination is set by the project specification.',
      names: ['RGB video', 'Depth', 'Instance masks', 'Hand pose'],
      hint: 'Drag the dividers to compare',
      note: 'Rendered illustration, not captured data',
      groups: [
        { k: 'set', name: 'Set', opts: [['line', 'Assembly'], ['kitchen', 'Kitchen'], ['depot', 'Warehouse']] },
        { k: 'light', name: 'Lighting', opts: [['both', 'Two-point'], ['warm', 'Single warm'], ['low', 'Low light']] },
        { k: 'view', name: 'Viewpoint', opts: [['ego', 'First person'], ['front', 'Fixed'], ['top', 'Overhead']] },
        { k: 'obj', name: 'Object', opts: [['0', 'Component'], ['1', 'Bottle'], ['2', 'Carton']] }
      ]
    },
    spec: {
      title: 'Project specification',
      rows: [
        ['Operators', 'Selected for the skills and experience the task requires'],
        ['Task', 'Single actions, continuous processes or long-horizon tasks'],
        ['Environment', 'Studio sets or operating sites'],
        ['Objects', 'Components, products or props specified by the client'],
        ['Viewpoint', 'First person, fixed, or synchronised multi-camera'],
        ['Modalities', 'Video, motion and contact, with others on request'],
        ['Annotation', 'Steps, outcomes or client-defined fields'],
        ['Delivery format', 'Compatible with the existing training pipeline']
      ]
    },
    coverage: {
      title: 'Condition coverage',
      body: 'The range of tasks, environments and objects is agreed before capture. Combinations are scheduled in advance, which limits repeated recording under near-identical conditions.',
      cols: ['Two-point lighting', 'Single warm light', 'Low light'],
      note: 'Rendered illustration'
    },

    lineup: {
      title: 'Robots and end effectors',
      body: 'People demonstrate the task. Viewpoint, range of motion and motion mapping are then planned for the target robot.',
      names: ['Human demonstration', 'Dexterous hand', 'Arm with gripper', 'Humanoid'],
      hint: 'Select a name to view it closely',
      note: 'Rendered illustration'
    },
    models: {
      title: 'World models and evaluation',
      views: ['First person', 'Fixed', 'Side', 'Overhead'],
      body: 'Synchronised multi-camera recordings under controlled conditions are also suitable for training world models and for comparative evaluation of policy models.'
    },

    quality: {
      title: 'Quality control',
      steps: [
        ['During capture', 'Picture, motion and synchronisation are checked on site. Takes that fail are recorded again.'],
        ['After capture', 'File integrity, timing and annotation consistency are verified.'],
        ['Before delivery', 'The batch is reviewed against the acceptance criteria.']
      ],
      note: 'Rendered illustration of take review'
    },
    rights: {
      title: 'Consent and licensing',
      rows: [
        ['Participants', 'Written, informed consent covering how the data will be used'],
        ['Sites', 'Written permission from the site owner to record and use footage'],
        ['Contract', 'Scope of use, exclusivity and retention period defined in the agreement']
      ]
    },

    form: {
      title: 'Project brief',
      rows: [
        { name: 'Robot', opts: ['Humanoid', 'Robot arm', 'Dexterous hand', 'Gripper', 'To be decided'] },
        { name: 'Task', opts: ['Pick and place', 'Assembly', 'Tool use', 'Sorting and packing', 'Household tasks', 'Other'] },
        { name: 'Environment', opts: ['Studio', 'Factory', 'Warehouse', 'Home', 'Other'] },
        { name: 'Viewpoint', opts: ['First person', 'Fixed', 'Wrist', 'Multi-camera'] },
        { name: 'Modalities', opts: ['RGB video', 'Depth', 'Hand pose', 'Contact', 'Language annotation'] },
        { name: 'Intended use', opts: ['Policy training', 'World models', 'Evaluation', 'Other'] }
      ],
      cta: 'Create email', subject: 'Project brief', none: 'Not specified', extra: 'Additional information:',
      direct: 'Or write to'
    },
    foot: { company: 'Vertex is operated by Droplet Labs', rights: '© 2026 Droplet Labs. All rights reserved.', invest: 'Partnership and investment' }
  },

  /* ============================== 中文 ============================== */
  zh: {
    meta: {
      title: 'Vertex · 机器人训练数据定制服务',
      desc: 'Vertex 为机器人公司和研究机构定制训练数据，依托影视制作级摄影棚与全球制造商网络，按项目组建采集产线。'
    },
    nav: { lang: 'EN', cta: '提交需求', menu: '菜单', close: '关闭', home: '首页', next: '下一页' },

    pages: {
      why: {
        name: '核心能力',
        subs: [
          { id: 'studio', t: '影视制作级摄影棚' },
          { id: 'network', t: '全球制造商网络' },
          { id: 'line', t: '按项目组建产线' }
        ]
      },
      data: {
        name: '数据服务', line: '采集条件、数据模态与标注规范按项目定义',
        title: '数据服务',
        lede: '采集条件、数据模态与标注规范按项目定义，交付格式与客户现有的训练流程保持一致。',
        subs: [
          { id: 'layers', t: '数据模态' },
          { id: 'spec', t: '项目规格' },
          { id: 'coverage', t: '条件覆盖' }
        ]
      },
      body: {
        name: '本体适配', line: '支持灵巧手与夹爪，以及机械臂和人形机器人',
        title: '本体适配',
        lede: '采集方案以目标机器人的自由度和末端执行器为依据，工作空间与传感器布置一并纳入设计。',
        subs: [
          { id: 'lineup-sec', t: '机器人与末端执行器' },
          { id: 'models', t: '世界模型与评测' }
        ]
      },
      trust: {
        name: '质量与合规', line: '书面验收标准，数据来源与授权可追溯',
        title: '质量与合规',
        lede: '验收标准在采集开始前以书面形式确认，后续各环节的检查均以此为依据。',
        subs: [
          { id: 'quality', t: '质量控制' },
          { id: 'rights', t: '知情同意与授权' }
        ]
      },
      work: {
        name: '提交需求', line: '请说明任务、目标机器人与数据用途',
        title: '提交项目需求',
        lede: '请选择适用项。系统将据此生成邮件草稿，发送前可自行修改。',
        subs: []
      }
    },

    hero: {
      title: ['机器人训练数据', '定制与生产'],
      sub: 'Vertex 根据客户的任务与机器人本体设计采集方案，组建专属产线，并按约定的验收标准交付训练数据。',
      cta1: '提交需求', cta2: '核心能力'
    },
    studio: {
      title: '影视制作级摄影棚',
      body: '光照、机位与布景均可预先设定并准确复现。同一任务能够在多组受控条件下采集，用于模型训练与评测。',
      groups: [
        { k: 'set', name: '布景', opts: [['line', '装配工位'], ['kitchen', '厨房'], ['depot', '仓储']] },
        { k: 'light', name: '光照', opts: [['both', '双侧布光'], ['warm', '单侧暖光'], ['low', '低照度']] },
        { k: 'cam', name: '机位', opts: [['wide', '全景'], ['close', '近景'], ['ego', '第一人称']] }
      ]
    },
    network: {
      title: '全球制造商网络',
      body: '采集可在全球各地制造商的实际生产环境中进行。示范由熟练工人完成，动作与工序均来自真实作业。'
    },
    line: {
      title: '按项目组建采集产线',
      body: '人员、设备与场地按项目配置，需求变更时可重新调整，采集规模也可随项目需要增减。'
    },
    services: { title: '服务内容' },
    contact: {
      title: '提交项目需求',
      body: '请说明任务、目标机器人与数据用途。合作范围与方式按项目灵活确定。',
      cta: '提交需求', other: '合作与投资咨询'
    },

    layers: {
      title: '数据模态',
      body: '一次采集可同步输出多种模态的数据，具体组合由项目规格确定。',
      names: ['RGB 视频', '深度', '实例分割', '手部位姿'],
      hint: '拖动分隔线进行对比',
      note: '画面为渲染示意，非实际采集数据',
      groups: [
        { k: 'set', name: '布景', opts: [['line', '装配工位'], ['kitchen', '厨房'], ['depot', '仓储']] },
        { k: 'light', name: '光照', opts: [['both', '双侧布光'], ['warm', '单侧暖光'], ['low', '低照度']] },
        { k: 'view', name: '视角', opts: [['ego', '第一人称'], ['front', '固定机位'], ['top', '俯视']] },
        { k: 'obj', name: '物品', opts: [['0', '零件'], ['1', '瓶体'], ['2', '纸盒']] }
      ]
    },
    spec: {
      title: '项目规格',
      rows: [
        ['采集人员', '按任务所需的技能与经验筛选'],
        ['任务', '单个动作、连续工序或长时序任务'],
        ['环境', '摄影棚布景或实际作业现场'],
        ['物品', '客户指定的零件、产品或道具'],
        ['视角', '第一人称、固定机位或多机位同步'],
        ['模态', '视频、动作与接触信息，可按需扩展'],
        ['标注', '步骤、结果或客户自定义字段'],
        ['交付格式', '与客户现有的训练流程兼容']
      ]
    },
    coverage: {
      title: '条件覆盖',
      body: '任务、环境与物品的变化范围在采集前确定，并据此安排组合计划，减少相近条件下的重复采集。',
      cols: ['双侧布光', '单侧暖光', '低照度'],
      note: '画面为渲染示意'
    },

    lineup: {
      title: '机器人与末端执行器',
      body: '任务由人完成示范，视角、动作范围与动作映射方式则根据目标机器人规划。',
      names: ['人类示范', '五指灵巧手', '机械臂与夹爪', '人形机器人'],
      hint: '选择名称可查看近景',
      note: '画面为渲染示意'
    },
    models: {
      title: '世界模型与评测',
      views: ['第一人称', '固定机位', '侧面', '俯视'],
      body: '多机位同步且条件受控的数据，也适用于世界模型训练和策略模型的对比评测。'
    },

    quality: {
      title: '质量控制',
      steps: [
        ['采集中', '现场检查画面、动作与同步状态，不合格的片段当场重录。'],
        ['采集后', '核对文件完整性与时间同步，并检查标注是否一致。'],
        ['交付前', '对照验收标准复核整批数据。']
      ],
      note: '片段审核过程的渲染示意'
    },
    rights: {
      title: '知情同意与授权',
      rows: [
        ['参与者', '在知情的前提下书面同意数据用途'],
        ['场地', '由场地方书面许可拍摄及使用'],
        ['合同', '约定使用范围、独占条件与保存期限']
      ]
    },

    form: {
      title: '项目需求单',
      rows: [
        { name: '机器人', opts: ['人形机器人', '机械臂', '灵巧手', '夹爪', '待定'] },
        { name: '任务', opts: ['抓取与放置', '装配', '工具使用', '分拣与包装', '家务操作', '其他'] },
        { name: '环境', opts: ['摄影棚', '工厂', '仓储', '居家', '其他'] },
        { name: '视角', opts: ['第一人称', '固定机位', '腕部', '多机位'] },
        { name: '模态', opts: ['RGB 视频', '深度', '手部位姿', '接触信息', '语言标注'] },
        { name: '数据用途', opts: ['策略模型训练', '世界模型', '评测', '其他'] }
      ],
      cta: '生成邮件', subject: '项目需求', none: '未选择', extra: '补充说明：',
      direct: '或直接发送邮件至'
    },
    foot: { company: 'Vertex 由 Droplet Labs 运营', rights: '© 2026 Droplet Labs 保留所有权利', invest: '合作与投资咨询' }
  }
};
