/* All copy for the Vertex site. Edit words here only. */
window.VX_CONTENT = {
  site: {
    /* Where the enquiry form is sent; that service forwards it by e-mail and keeps the address. While this is empty the
       form is switched off and says so. To switch it on: 'https://forms.dropletlabs.xyz/vertex' */
    form: '',
    parent: 'https://dropletlabs.xyz',
    hrefs: { home: 'index.html', why: 'index.html', data: 'data.html', body: 'body.html', trust: 'trust.html', work: 'work.html' },
    menu: ['why', 'data', 'body', 'trust'],
    order: ['data', 'body', 'trust']
  },

  copy: {
    meta: {
      title: 'Vertex · Custom training data for robotics',
      desc: 'Vertex produces custom training data for robotics companies and research labs, with access to film-grade studios worldwide, a global manufacturer network and capture lines built per project.'
    },
    nav: { cta: 'Submit a brief', menu: 'Menu', close: 'Close', next: 'Next' },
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
        lede: 'One sentence and an email address are enough to start. Every other item is optional.',
        alt: { title: 'Partnership and investment', lede: 'A few sentences and an email address are enough to start.' },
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
      extra: 'Volume, target date or confidentiality requirements',
      kind: { name: 'Enquiry', opts: ['Training data project', 'Partnership or investment'] },
      ask2: 'What would you like to discuss?',
      hint2: 'For example, a research cooperation, production sites or studios, or an investment',
      name: 'Name', company: 'Company or institution', email: 'Work email', optional: 'optional',
      cta: 'Send', sending: 'Sending',
      safe: 'Confidential material is not needed for first contact. Your details are used only to reply to this enquiry.',
      needAsk: 'Please describe the difficulty in one sentence.', needAsk2: 'Please say briefly what you would like to discuss.',
      needEmail: 'Please enter a valid email address for our reply.',
      off: 'Online submission is temporarily unavailable. Please try again later.',
      failed: 'The enquiry was not sent. Your text is still here, so please try again in a moment.',
      busy: 'Several enquiries were sent in a short time. Please try again in a minute.',
      done: 'Enquiry sent', doneText: 'Thank you. We will reply to', again: 'Send another enquiry'
    },
    foot: { rights: '© 2026 Droplet Labs. All rights reserved.' }
  }
};
