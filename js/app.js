/**
 * app.js — Vue 3 应用主入口
 * 负责 SPA 路由、状态管理、组件逻辑
 */

// 初始化示例数据
Store.seedDemoData();

const app = Vue.createApp({
  data() {
    return {
      // === 路由 ===
      currentRoute: 'home',    // home | create | detail | settle
      currentGroupId: null,

      // === 首页 ===
      searchKeyword: '',
      activeCategory: '全部',
      categories: [
        { label: '全部', value: '全部' },
        { label: '🥤 奶茶', value: '奶茶' },
        { label: '🛒 超市', value: '超市' },
        { label: '📦 快递代取', value: '快递代取' },
        { label: '✨ 自定义', value: '自定义' }
      ],
      groups: [],

      // === 创建拼单 ===
      createForm: {
        title: '',
        initiator: '',
        type: '奶茶',
        targetCount: '3',
        deadline: '',
        items: [{ name: '', price: '' }],
        discountDesc: '',
        discountAmount: '',
        deliveryFee: ''
      },
      showTypePicker: false,
      showDeadlinePicker: false,
      deadlinePickerTarget: 'create',  // 'create' | 'edit'
      minDate: new Date(),
      typeColumns: [
        { text: '🥤 奶茶', value: '奶茶' },
        { text: '🛒 超市', value: '超市' },
        { text: '📦 快递代取', value: '快递代取' },
        { text: '✨ 自定义', value: '自定义' }
      ],

      // === 参团 ===
      showJoinPopup: false,
      joinForm: {
        name: '',
        choices: [],
        note: ''
      },

      // === 用户 ===
      currentUser: '',

      // === 管理面板 ===
      showManagePanel: false,
      manualAddName: '',
      editForm: {
        title: '',
        targetCount: 3,
        deadline: '',
        discountDesc: '',
        discountAmount: '',
        deliveryFee: ''
      }
    };
  },

  computed: {
    // 当前页面标题
    pageTitle() {
      const titles = {
        home: '拼一下 🧩',
        create: '发起拼单',
        detail: '拼单详情',
        settle: '结算单'
      };
      return titles[this.currentRoute] || '拼一下';
    },

    // 是否显示返回按钮
    showBack() {
      return this.currentRoute !== 'home';
    },

    // 当前查看的拼单（依赖 groups 确保数据更新后重新计算）
    currentGroup() {
      if (!this.currentGroupId) return null;
      return this.groups.find(g => g.id === this.currentGroupId) || null;
    },

    // 筛选后的拼单列表（按截止时间升序：最近的排最前）
    filteredGroups() {
      let list = this.groups;
      if (this.activeCategory !== '全部') {
        list = list.filter(g => g.type === this.activeCategory);
      }
      if (this.searchKeyword.trim()) {
        const kw = this.searchKeyword.trim().toLowerCase();
        list = list.filter(g =>
          g.title.toLowerCase().includes(kw) ||
          g.initiator.toLowerCase().includes(kw)
        );
      }
      // 按截止时间升序（越临近截止越靠前），已完成/已取消排最后
      return list.sort((a, b) => {
        if (a.status !== '进行中' && b.status === '进行中') return 1;
        if (a.status === '进行中' && b.status !== '进行中') return -1;
        return (a.deadline || 0) - (b.deadline || 0);
      });
    },

    // 预估参团应付金额
    previewJoinAmount() {
      if (!this.currentGroup || this.joinForm.choices.length === 0) return 0;
      const tempParticipant = {
        name: '我',
        choices: this.joinForm.choices,
        note: ''
      };
      return Utils.calcParticipantAmount(
        this.currentGroup,
        tempParticipant
      );
    },

    // 结算总金额
    totalAmount() {
      return this.currentGroup ? Utils.calcTotalAmount(this.currentGroup) : 0;
    }
  },

  methods: {
    // === 数据刷新 ===
    refreshGroups() {
      this.groups = Store.getAll();
    },

    // === 路由导航 ===
    navigateTo(route, id) {
      this.currentRoute = route;
      this.currentGroupId = id || null;
      this.refreshGroups();
      window.scrollTo(0, 0);

      // 更新 hash
      if (route === 'home') {
        window.location.hash = '';
      } else if (id) {
        window.location.hash = `#/${route}/${id}`;
      } else {
        window.location.hash = `#/${route}`;
      }
    },

    goBack() {
      if (this.currentRoute === 'detail' || this.currentRoute === 'settle') {
        this.navigateTo('home');
      } else if (this.currentRoute === 'create') {
        this.navigateTo('home');
      }
    },

    // === 类型标签 ===
    typeLabel(type) {
      const map = { '奶茶': '🥤 奶茶', '超市': '🛒 超市', '快递代取': '📦 代取', '自定义': '✨ 自定义' };
      return map[type] || type;
    },

    statusLabel(status) {
      const map = { '进行中': '进行中', '已完成': '已完成', '已取消': '已取消' };
      return map[status] || status;
    },

    // === 首页 ===
    groupProgress(group) {
      return Utils.progress(group);
    },

    formatDeadline(ts) {
      return Utils.formatDeadline(ts);
    },

    onSearch() {
      // 搜索由 computed 自动处理
    },

    // === 创建拼单 ===
    addItem() {
      this.createForm.items.push({ name: '', price: '' });
    },

    removeItem(idx) {
      if (this.createForm.items.length > 1) {
        this.createForm.items.splice(idx, 1);
      }
    },

    onTypeConfirm({ selectedOptions }) {
      if (selectedOptions && selectedOptions[0]) {
        this.createForm.type = selectedOptions[0].value;
      }
      this.showTypePicker = false;
    },

    onDeadlineConfirm(value) {
      const ts = new Date(value).getTime();
      if (this.deadlinePickerTarget === 'edit') {
        this.editForm.deadline = ts;
      } else {
        this.createForm.deadline = ts;
      }
      this.showDeadlinePicker = false;
    },

    createGroup() {
      // 验证
      if (!this.createForm.title.trim()) {
        vant.showToast('请输入拼单标题');
        return;
      }
      if (!this.createForm.initiator.trim()) {
        vant.showToast('请输入发起人昵称');
        return;
      }
      const validItems = this.createForm.items.filter(i => i.name.trim() && i.price);
      if (validItems.length === 0) {
        vant.showToast('请至少添加一个商品选项');
        return;
      }

      const group = {
        id: Utils.generateId(),
        title: this.createForm.title.trim(),
        initiator: this.createForm.initiator.trim(),
        type: this.createForm.type,
        items: validItems.map(i => ({
          name: i.name.trim(),
          price: String(parseFloat(i.price) || 0)
        })),
        targetCount: parseInt(this.createForm.targetCount) || 3,
        deadline: this.createForm.deadline || Date.now() + 3600000,
        status: '进行中',
        discountDesc: this.createForm.discountDesc.trim(),
        discountAmount: this.createForm.discountAmount || '0',
        deliveryFee: this.createForm.deliveryFee || '0',
        participants: [],
        createdAt: Date.now()
      };

      this.currentUser = group.initiator;
      Store.add(group);
      vant.showToast({ message: '拼单创建成功！', icon: 'success' });

      // 重置表单
      this.createForm = {
        title: '',
        initiator: '',
        type: '奶茶',
        targetCount: '3',
        deadline: '',
        items: [{ name: '', price: '' }],
        discountDesc: '',
        discountAmount: '',
        deliveryFee: ''
      };

      this.navigateTo('detail', group.id);
    },

    // === 参团 ===
    toggleChoice(idx) {
      const item = this.currentGroup.items[idx];
      if (!item) return;
      const found = this.joinForm.choices.indexOf(item.name);
      if (found > -1) {
        this.joinForm.choices.splice(found, 1);
      } else {
        this.joinForm.choices.push(item.name);
      }
    },

    joinGroup() {
      if (!this.joinForm.name.trim()) {
        vant.showToast('请输入你的昵称');
        return;
      }
      if (this.joinForm.choices.length === 0) {
        vant.showToast('请至少选择一个商品');
        return;
      }

      // 检查是否重复加入
      const exists = this.currentGroup.participants.find(
        p => p.name === this.joinForm.name.trim()
      );
      if (exists) {
        vant.showToast('你已经参加过了！');
        return;
      }

      const participant = {
        name: this.joinForm.name.trim(),
        choices: [...this.joinForm.choices],
        note: this.joinForm.note.trim(),
        paid: false
      };

      Store.addParticipant(this.currentGroupId, participant);
      this.currentUser = participant.name;

      // 重置
      this.showJoinPopup = false;
      this.joinForm = { name: '', choices: [], note: '' };
      this.refreshGroups();
      vant.showToast({ message: '参团成功！', icon: 'success' });
    },

    // === 结束拼单 ===
    finishGroup() {
      vant.showConfirmDialog({
        title: '确认结束',
        message: '结束拼单后将生成结算单，确定吗？'
      }).then(() => {
        const group = { ...this.currentGroup };
        group.status = '已完成';
        Store.update(group);
        this.refreshGroups();
        vant.showToast('拼单已结束');
        this.navigateTo('settle', group.id);
      }).catch(() => {});
    },

    // === 管理面板 ===
    openManagePanel() {
      const g = this.currentGroup;
      this.editForm = {
        title: g.title,
        targetCount: g.targetCount,
        deadline: g.deadline,
        discountDesc: g.discountDesc,
        discountAmount: g.discountAmount,
        deliveryFee: g.deliveryFee
      };
      this.deadlinePickerTarget = 'edit';
      this.showManagePanel = true;
    },

    closeManagePanel() {
      this.showManagePanel = false;
    },

    saveEdit() {
      const group = { ...this.currentGroup };
      if (this.editForm.title.trim()) group.title = this.editForm.title.trim();
      group.targetCount = parseInt(this.editForm.targetCount) || 3;
      group.deadline = this.editForm.deadline || group.deadline;
      group.discountDesc = this.editForm.discountDesc.trim();
      group.discountAmount = this.editForm.discountAmount || '0';
      group.deliveryFee = this.editForm.deliveryFee || '0';
      Store.update(group);
      this.showManagePanel = false;
      this.refreshGroups();
      vant.showToast({ message: '修改已保存', icon: 'success' });
    },

    removeParticipant(idx) {
      vant.showConfirmDialog({
        title: '确认移除',
        message: `确定要将 ${this.currentGroup.participants[idx].name} 移出拼单吗？`
      }).then(() => {
        const group = { ...this.currentGroup };
        group.participants.splice(idx, 1);
        Store.update(group);
        this.refreshGroups();
        vant.showToast('已移除');
      }).catch(() => {});
    },

    manualAddParticipant() {
      const name = this.manualAddName.trim();
      if (!name) {
        vant.showToast('请输入昵称');
        return;
      }
      // 检查重复
      const exists = this.currentGroup.participants.find(p => p.name === name);
      if (exists) {
        vant.showToast('该用户已参加');
        return;
      }
      const participant = {
        name: name,
        choices: [],
        note: '（由发起人手动添加）',
        paid: false
      };
      Store.addParticipant(this.currentGroupId, participant);
      this.manualAddName = '';
      this.refreshGroups();
      vant.showToast({ message: '已添加 ' + name, icon: 'success' });
    },

    // === 结算 ===
    shareSettlement() {
      const text = Utils.generateSettlementText(this.currentGroup);
      navigator.clipboard.writeText(text).then(() => {
        vant.showToast({ message: '已复制，可粘贴到微信群分享！', icon: 'success' });
      }).catch(() => {
        vant.showToast('复制失败，请手动截图');
      });
    },

    calcParticipantAmount(group, participant) {
      return Utils.calcParticipantAmount(group, participant).toFixed(2);
    },

    timeRemaining(group) {
      return Utils.timeRemaining(group);
    },

    // === 解析 URL hash ===
    parseHash() {
      const hash = window.location.hash.slice(1); // 去掉 #
      if (!hash || hash === '/') {
        this.currentRoute = 'home';
        return;
      }

      const parts = hash.split('/').filter(Boolean);
      if (parts[0] === 'create') {
        this.currentRoute = 'create';
      } else if (parts[0] === 'detail' && parts[1]) {
        this.currentRoute = 'detail';
        this.currentGroupId = parts[1];
      } else if (parts[0] === 'settle' && parts[1]) {
        this.currentRoute = 'settle';
        this.currentGroupId = parts[1];
      } else {
        this.currentRoute = 'home';
      }
    }
  },

  watch: {
    // 路由变化时刷新数据
    currentRoute() {
      this.refreshGroups();
    }
  },

  mounted() {
    this.parseHash();
    this.refreshGroups();

    // 监听浏览器前进/后退
    window.addEventListener('hashchange', () => {
      this.parseHash();
      this.refreshGroups();
    });

    // 定时刷新（更新倒计时等）
    setInterval(() => {
      this.refreshGroups();
    }, 30000);
  }
});

// 注册 Vant 组件
app.use(vant);

// 注册全局工具函数，使模板中可直接访问
app.config.globalProperties.Utils = Utils;
app.config.globalProperties.Store = Store;

// 挂载
app.mount('#app');
