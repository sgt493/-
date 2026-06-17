/**
 * store.js — localStorage 数据持久化模块
 * 所有拼单数据存储在浏览器 localStorage 中
 */

const STORE_KEY = 'pinyixia_groups';
const STORE_VERSION_KEY = 'pinyixia_version';
const STORE_VERSION = 2;  // 升级数据时递增此版本号，旧数据自动清空

const Store = {
  /**
   * 读取所有拼单数据
   */
  getAll() {
    try {
      const raw = localStorage.getItem(STORE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch (e) {
      console.error('读取数据失败', e);
      return [];
    }
  },

  /**
   * 保存所有拼单数据
   */
  saveAll(groups) {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(groups));
    } catch (e) {
      console.error('保存数据失败', e);
    }
  },

  /**
   * 根据 ID 获取单个拼单
   */
  getById(id) {
    const groups = this.getAll();
    return groups.find(g => g.id === id) || null;
  },

  /**
   * 新增拼单
   */
  add(group) {
    const groups = this.getAll();
    groups.unshift(group);
    this.saveAll(groups);
    return group;
  },

  /**
   * 更新拼单（替换整个对象）
   */
  update(updatedGroup) {
    const groups = this.getAll();
    const idx = groups.findIndex(g => g.id === updatedGroup.id);
    if (idx !== -1) {
      groups[idx] = updatedGroup;
      this.saveAll(groups);
      return true;
    }
    return false;
  },

  /**
   * 删除拼单
   */
  remove(id) {
    const groups = this.getAll();
    const filtered = groups.filter(g => g.id !== id);
    this.saveAll(filtered);
  },

  /**
   * 添加参与者到拼单
   */
  addParticipant(groupId, participant) {
    const group = this.getById(groupId);
    if (!group) return false;
    if (!group.participants) group.participants = [];
    group.participants.push(participant);
    return this.update(group);
  },

  /**
   * 生成示例数据（首次使用时填充）
   */
  seedDemoData() {
    if (this.getAll().length > 0) return;
    const now = Date.now();
    const h = 3600000;  // 1小时
    const demo = [
      // ===== 奶茶类 =====
      {
        id: 'demo1',
        title: '茶百道奶茶拼单',
        type: '奶茶',
        initiator: '小明',
        items: [
          { name: '杨枝甘露（中杯）', price: '16' },
          { name: '茉莉奶绿（大杯）', price: '12' },
          { name: '豆乳米麻薯（中杯）', price: '18' },
          { name: '桂花酒酿奶茶', price: '14' }
        ],
        targetCount: 4,
        deadline: now + h * 0.5,
        status: '进行中',
        discountDesc: '满50减10',
        discountAmount: '10',
        deliveryFee: '5',
        participants: [
          { name: '小红', choices: ['杨枝甘露（中杯）'], note: '少糖去冰', paid: false },
          { name: '小刚', choices: ['茉莉奶绿（大杯）', '豆乳米麻薯（中杯）'], note: '', paid: false }
        ],
        createdAt: now - h * 0.3
      },
      {
        id: 'demo2',
        title: '喜茶多肉葡萄季',
        type: '奶茶',
        initiator: '阿玲',
        items: [
          { name: '多肉葡萄（芝芝）', price: '29' },
          { name: '烤黑糖波波牛乳', price: '22' },
          { name: '满杯红柚', price: '18' },
          { name: '芝芝莓莓', price: '32' }
        ],
        targetCount: 3,
        deadline: now + h * 0.75,
        status: '进行中',
        discountDesc: '满60减12',
        discountAmount: '12',
        deliveryFee: '6',
        participants: [
          { name: '周周', choices: ['多肉葡萄（芝芝）'], note: '少少糖', paid: false },
          { name: '小慧', choices: ['烤黑糖波波牛乳'], note: '热的', paid: false },
          { name: '思雨', choices: ['满杯红柚'], note: '', paid: false }
        ],
        createdAt: now - h * 0.5
      },
      {
        id: 'demo3',
        title: '蜜雪冰城下午茶',
        type: '奶茶',
        initiator: '小刘',
        items: [
          { name: '柠檬水', price: '4' },
          { name: '珍珠奶茶', price: '7' },
          { name: '冰淇淋', price: '3' },
          { name: '圣代', price: '6' }
        ],
        targetCount: 5,
        deadline: now + h * 2,
        status: '进行中',
        discountDesc: '满30减5',
        discountAmount: '5',
        deliveryFee: '2',
        participants: [
          { name: '阿强', choices: ['珍珠奶茶', '冰淇淋'], note: '', paid: true },
          { name: '婷婷', choices: ['柠檬水'], note: '少冰', paid: false },
          { name: '大伟', choices: ['珍珠奶茶', '圣代'], note: '', paid: false }
        ],
        createdAt: now - h * 1
      },
      {
        id: 'demo4',
        title: '霸王茶姬新品尝鲜',
        type: '奶茶',
        initiator: '思思',
        items: [
          { name: '伯牙绝弦', price: '22' },
          { name: '花田乌龙', price: '18' },
          { name: '桂馥兰香', price: '20' }
        ],
        targetCount: 4,
        deadline: now + h * 3,
        status: '进行中',
        discountDesc: '满50减8',
        discountAmount: '8',
        deliveryFee: '4',
        participants: [
          { name: '雅琪', choices: ['伯牙绝弦'], note: '去冰三分糖', paid: false }
        ],
        createdAt: now - h * 0.2
      },
      {
        id: 'demo5',
        title: '一点点奶茶拼单',
        type: '奶茶',
        initiator: '老王',
        items: [
          { name: '四季奶青（大）', price: '13' },
          { name: '波霸奶茶（大）', price: '12' },
          { name: '冰淇淋红茶', price: '15' },
          { name: '乌龙奶茶', price: '12' }
        ],
        targetCount: 4,
        deadline: now - h * 2,
        status: '已完成',
        discountDesc: '满40减8',
        discountAmount: '8',
        deliveryFee: '3',
        participants: [
          { name: '阿豪', choices: ['波霸奶茶（大）'], note: '', paid: true },
          { name: '丽丽', choices: ['四季奶青（大）'], note: '波霸多一点', paid: true },
          { name: '嘉文', choices: ['冰淇淋红茶', '乌龙奶茶'], note: '', paid: true },
          { name: '小雪', choices: ['四季奶青（大）'], note: '无糖', paid: true }
        ],
        createdAt: now - h * 5
      },

      // ===== 超市类 =====
      {
        id: 'demo6',
        title: '天猫超市99-20凑单',
        type: '超市',
        initiator: '小美',
        items: [
          { name: '维达纸巾一提（3包装）', price: '15.9' },
          { name: '蓝月亮洗衣液1kg', price: '25.9' },
          { name: '乐事薯片大礼包', price: '29.9' },
          { name: '可口可乐12罐装', price: '22.9' },
          { name: '奥利奥饼干组合', price: '19.9' }
        ],
        targetCount: 3,
        deadline: now + h * 24,
        status: '进行中',
        discountDesc: '满99减20',
        discountAmount: '20',
        deliveryFee: '0',
        participants: [
          { name: '娜娜', choices: ['维达纸巾一提（3包装）', '蓝月亮洗衣液1kg'], note: '', paid: false }
        ],
        createdAt: now - h * 2
      },
      {
        id: 'demo7',
        title: '宿舍零食大采购',
        type: '超市',
        initiator: '浩哥',
        items: [
          { name: '三只松鼠坚果礼盒', price: '39' },
          { name: '良品铺子肉脯', price: '18' },
          { name: '康师傅方便面5连包', price: '12.5' },
          { name: '伊利纯牛奶一箱', price: '45' }
        ],
        targetCount: 5,
        deadline: now + h * 5,
        status: '进行中',
        discountDesc: '满100减15',
        discountAmount: '15',
        deliveryFee: '0',
        participants: [
          { name: '小峰', choices: ['康师傅方便面5连包', '伊利纯牛奶一箱'], note: '', paid: false },
          { name: '阿泽', choices: ['三只松鼠坚果礼盒'], note: '', paid: false }
        ],
        createdAt: now - h * 1.5
      },
      {
        id: 'demo8',
        title: '开学季日用品团购',
        type: '超市',
        initiator: '学姐小林',
        items: [
          { name: '床单三件套', price: '59' },
          { name: '衣架20个装', price: '9.9' },
          { name: '收纳箱大号', price: '25' },
          { name: '拖鞋', price: '12' }
        ],
        targetCount: 4,
        deadline: now + h * 48,
        status: '已取消',
        discountDesc: '',
        discountAmount: '0',
        deliveryFee: '0',
        participants: [],
        createdAt: now - h * 6
      },

      // ===== 快递代取 =====
      {
        id: 'demo9',
        title: '菜鸟驿站代取快递',
        type: '快递代取',
        initiator: '阿杰',
        items: [
          { name: '代取（小件）', price: '2' },
          { name: '代取（中件）', price: '3.5' },
          { name: '代取（大件/重件）', price: '5' }
        ],
        targetCount: 6,
        deadline: now + h * 1.5,
        status: '进行中',
        discountDesc: '',
        discountAmount: '0',
        deliveryFee: '0',
        participants: [
          { name: '小丽', choices: ['代取（小件）'], note: '放宿舍门口鞋架', paid: false },
          { name: '阿超', choices: ['代取（大件/重件）'], note: '到付就行', paid: false },
          { name: '老张', choices: ['代取（小件）', '代取（中件）'], note: '', paid: false }
        ],
        createdAt: now - h * 2
      },
      {
        id: 'demo10',
        title: '邮政+顺丰快递代取',
        type: '快递代取',
        initiator: '跑腿小王子',
        items: [
          { name: '代取（小件）', price: '2.5' },
          { name: '代取（大件/重件）', price: '6' }
        ],
        targetCount: 4,
        deadline: now + h * 4,
        status: '进行中',
        discountDesc: '',
        discountAmount: '0',
        deliveryFee: '0',
        participants: [
          { name: '圆圆', choices: ['代取（小件）'], note: '邮政的', paid: false }
        ],
        createdAt: now - h * 1
      },
      {
        id: 'demo11',
        title: '京东快递代取',
        type: '快递代取',
        initiator: '快递侠',
        items: [
          { name: '代取（小件）', price: '2' },
          { name: '代取（大件）', price: '5' }
        ],
        targetCount: 5,
        deadline: now - h * 8,
        status: '已完成',
        discountDesc: '',
        discountAmount: '0',
        deliveryFee: '0',
        participants: [
          { name: '晓明', choices: ['代取（小件）'], note: '京东快递', paid: true },
          { name: '芳芳', choices: ['代取（小件）'], note: '', paid: true },
          { name: '大林', choices: ['代取（大件）'], note: '重的，辛苦', paid: true }
        ],
        createdAt: now - h * 12
      },
      {
        id: 'demo12',
        title: '顺路代取快递（大小件均可）',
        type: '快递代取',
        initiator: '顺路的小陈',
        items: [
          { name: '代取（小件）', price: '1.5' },
          { name: '代取（中件）', price: '3' },
          { name: '代取（大件）', price: '5' }
        ],
        targetCount: 8,
        deadline: now + h * 6,
        status: '进行中',
        discountDesc: '',
        discountAmount: '0',
        deliveryFee: '0',
        participants: [],
        createdAt: now - h * 0.5
      },

      // ===== 自定义类 =====
      {
        id: 'demo13',
        title: '拼多多纸巾拼团（维达）',
        type: '自定义',
        initiator: '省钱达人',
        items: [
          { name: '维达抽纸1箱（24包）', price: '35' },
          { name: '维达卷纸1提（12卷）', price: '22' }
        ],
        targetCount: 6,
        deadline: now + h * 36,
        status: '进行中',
        discountDesc: '3人成团减8元/人',
        discountAmount: '8',
        deliveryFee: '0',
        participants: [
          { name: '室友A', choices: ['维达抽纸1箱（24包）'], note: '', paid: false },
          { name: '隔壁老王', choices: ['维达卷纸1提（12卷）'], note: '', paid: false },
          { name: '楼下小李', choices: ['维达抽纸1箱（24包）'], note: '', paid: false }
        ],
        createdAt: now - h * 4
      },
      {
        id: 'demo14',
        title: '打印店凑单（复习资料）',
        type: '自定义',
        initiator: '学霸小李',
        items: [
          { name: '黑白打印（每10页）', price: '1' },
          { name: '彩色打印（每5页）', price: '2' },
          { name: '装订', price: '3' }
        ],
        targetCount: 5,
        deadline: now - h * 16,
        status: '已完成',
        discountDesc: '',
        discountAmount: '0',
        deliveryFee: '0',
        participants: [
          { name: '同学甲', choices: ['黑白打印（每10页）', '装订'], note: '思修笔记', paid: true },
          { name: '同学乙', choices: ['彩色打印（每5页）'], note: 'PPT', paid: true },
          { name: '同学丙', choices: ['黑白打印（每10页）', '黑白打印（每10页）', '装订'], note: '高数资料', paid: true }
        ],
        createdAt: now - h * 20
      }
    ];
    this.saveAll(demo);
  }
};
