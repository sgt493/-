/**
 * utils.js — 计算工具模块
 * 金额分摊、满减计算等纯前端业务逻辑
 */

const Utils = {
  /**
   * 生成唯一 ID
   */
  generateId() {
    return 'gp_' + Date.now().toString(36) + '_' + Math.random().toString(36).substr(2, 6);
  },

  /**
   * 格式化截止时间
   */
  formatDeadline(timestamp) {
    if (!timestamp) return '';
    const d = new Date(timestamp);
    const now = new Date();
    const diff = d - now;

    if (diff < 0) return '已截止';

    const hours = Math.floor(diff / 3600000);
    const mins = Math.floor((diff % 3600000) / 60000);

    if (hours < 24) {
      if (hours > 0) return `${hours}小时${mins}分钟后截止`;
      return `${mins}分钟后截止`;
    }

    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    const hour = String(d.getHours()).padStart(2, '0');
    const minute = String(d.getMinutes()).padStart(2, '0');
    return `${month}-${day} ${hour}:${minute}`;
  },

  /**
   * 计算拼单进度百分比
   */
  progress(group) {
    if (!group.targetCount || group.targetCount === 0) return 0;
    return Math.min(Math.round((group.participants.length / group.targetCount) * 100), 100);
  },

  /**
   * 计算剩余时间（毫秒）
   */
  timeRemaining(group) {
    if (group.status !== '进行中') return 0;
    const remaining = group.deadline - Date.now();
    return Math.max(remaining, 0);
  },

  /**
   * 计算单个参与者的应付金额
   * 规则：按选择商品单价总和占所有参与者总金额的比例，分摊优惠和配送费
   */
  calcParticipantAmount(group, participant) {
    if (!group || !participant || !participant.choices) return 0;

    // 该参与者选择的商品总价
    let personTotal = 0;
    for (const choice of participant.choices) {
      const item = group.items.find(i => i.name === choice);
      if (item) {
        personTotal += parseFloat(item.price) || 0;
      }
    }

    // 所有参与者商品总价（原价）
    let allTotal = personTotal;
    for (const p of group.participants) {
      if (p === participant) continue;
      for (const choice of (p.choices || [])) {
        const item = group.items.find(i => i.name === choice);
        if (item) {
          allTotal += parseFloat(item.price) || 0;
        }
      }
    }

    if (allTotal === 0) return 0;

    // 优惠金额（所有参与者均摊）
    const discount = parseFloat(group.discountAmount) || 0;
    const delivery = parseFloat(group.deliveryFee) || 0;
    const totalDeduction = discount;
    const totalAddition = delivery;
    const participantCount = group.participants.length || 1;

    let amount = personTotal;

    // 按个人金额占比分摊优惠
    if (discount > 0 && allTotal > 0) {
      amount -= (personTotal / allTotal) * discount;
    }

    // 配送费均摊
    if (delivery > 0) {
      amount += delivery / participantCount;
    }

    return Math.round(amount * 100) / 100;
  },

  /**
   * 计算拼单总金额（所有参与者应付之和）
   */
  calcTotalAmount(group) {
    if (!group) return 0;
    let total = 0;
    for (const p of group.participants) {
      total += this.calcParticipantAmount(group, p);
    }
    return Math.round(total * 100) / 100;
  },

  /**
   * 生成结算文本（用于复制分享）
   */
  generateSettlementText(group) {
    let text = `📋 拼单结算单\n`;
    text += `━━━━━━━━━━━━\n`;
    text += `标题：${group.title}\n`;
    text += `发起人：${group.initiator}\n`;
    text += `类型：${group.type}\n`;
    text += `━━━━━━━━━━━━\n`;
    text += `\n`;

    for (const p of group.participants) {
      const amount = this.calcParticipantAmount(group, p);
      text += `${p.name}：${p.choices.join('、')}  →  ¥${amount.toFixed(2)}\n`;
    }

    text += `\n━━━━━━━━━━━━\n`;
    text += `总计：¥${this.calcTotalAmount(group).toFixed(2)}\n`;
    if (group.discountAmount > 0) {
      text += `优惠：-¥${group.discountAmount}\n`;
    }
    if (group.deliveryFee > 0) {
      text += `配送费：¥${group.deliveryFee}\n`;
    }
    text += `\n💡 来自「拼一下」校园拼单平台`;
    return text;
  }
};
