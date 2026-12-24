// 500 个常用字，分 30 天。每项：字 拼音 例词。改字表只需改这里。
const DAYS = [
"数字|一 yī 一个,二 èr 二月,三 sān 三天,四 sì 四个,五 wǔ 五月,六 liù 六岁,七 qī 七天,八 bā 八月,九 jiǔ 九月,十 shí 十个,百 bǎi 一百,千 qiān 一千,万 wàn 一万,零 líng 零食,个 gè 个子,两 liǎng 两个,几 jǐ 几个",
"身体|人 rén 大人,口 kǒu 门口,手 shǒu 小手,足 zú 足球,目 mù 目光,耳 ěr 耳朵,头 tóu 头发,牙 yá 牙齿,心 xīn 开心,身 shēn 身体,脚 jiǎo 小脚,眼 yǎn 眼睛,嘴 zuǐ 嘴巴,脸 liǎn 笑脸,舌 shé 舌头,发 fà 头发,鼻 bí 鼻子",
"大自然|日 rì 日出,月 yuè 月亮,水 shuǐ 喝水,火 huǒ 火车,山 shān 高山,石 shí 石头,田 tián 田地,土 tǔ 土地,木 mù 木头,禾 hé 禾苗,天 tiān 天空,地 dì 大地,云 yún 白云,雨 yǔ 下雨,风 fēng 大风,雪 xuě 下雪,电 diàn 电话",
"家人|爸 bà 爸爸,妈 mā 妈妈,哥 gē 哥哥,姐 jiě 姐姐,弟 dì 弟弟,妹 mèi 妹妹,爷 yé 爷爷,奶 nǎi 奶奶,我 wǒ 我们,你 nǐ 你好,他 tā 他们,她 tā 她的,们 men 我们,家 jiā 回家,儿 ér 儿子,女 nǚ 女儿,子 zǐ 孩子",
"方位|大 dà 大小,小 xiǎo 小鸟,多 duō 多少,少 shǎo 很少,上 shàng 上学,下 xià 下来,左 zuǒ 左手,右 yòu 右手,中 zhōng 中间,前 qián 前面,后 hòu 后面,里 lǐ 里面,外 wài 外面,东 dōng 东西,西 xī 西瓜,南 nán 南方,北 běi 北方",
"动物|牛 niú 小牛,羊 yáng 山羊,马 mǎ 白马,鸟 niǎo 小鸟,鱼 yú 金鱼,虫 chóng 小虫,猫 māo 小猫,狗 gǒu 小狗,鸡 jī 公鸡,鸭 yā 鸭子,兔 tù 兔子,虎 hǔ 老虎,龙 lóng 恐龙,象 xiàng 大象,猴 hóu 猴子,熊 xióng 小熊,蛇 shé 小蛇",
"颜色植物|红 hóng 红色,黄 huáng 黄色,蓝 lán 蓝天,绿 lǜ 绿色,白 bái 白色,黑 hēi 黑色,花 huā 红花,草 cǎo 小草,树 shù 大树,叶 yè 树叶,果 guǒ 水果,瓜 guā 西瓜,米 mǐ 大米,豆 dòu 豆子,林 lín 树林,竹 zhú 竹子,色 sè 颜色",
"动一动|来 lái 回来,去 qù 出去,走 zǒu 走路,跑 pǎo 跑步,跳 tiào 跳高,飞 fēi 飞机,看 kàn 看书,听 tīng 听话,说 shuō 说话,读 dú 读书,写 xiě 写字,吃 chī 吃饭,喝 hē 喝水,坐 zuò 坐下,站 zhàn 车站,开 kāi 开门,关 guān 关门",
"小帮手字|的 de 我的,是 shì 不是,不 bù 不要,了 le 好了,在 zài 现在,有 yǒu 没有,和 hé 我和你,也 yě 也是,很 hěn 很好,都 dōu 都是,就 jiù 就是,还 hái 还有,这 zhè 这个,那 nà 那个,吗 ma 好吗,呢 ne 你呢,没 méi 没有",
"学校|学 xué 学习,校 xiào 学校,老 lǎo 老师,师 shī 老师,生 shēng 学生,同 tóng 同学,书 shū 书包,本 běn 本子,笔 bǐ 铅笔,字 zì 汉字,文 wén 语文,课 kè 上课,问 wèn 问题,答 dá 回答,班 bān 班长,画 huà 画画,纸 zhǐ 白纸",
"时间|年 nián 今年,早 zǎo 早上,晚 wǎn 晚上,今 jīn 今天,明 míng 明天,昨 zuó 昨天,时 shí 时间,分 fēn 分钟,点 diǎn 一点,星 xīng 星星,期 qī 星期,春 chūn 春天,夏 xià 夏天,秋 qiū 秋天,冬 dōng 冬天,午 wǔ 中午,夜 yè 夜晚",
"什么样|好 hǎo 好人,高 gāo 高兴,长 cháng 长短,短 duǎn 很短,新 xīn 新年,旧 jiù 旧书,快 kuài 快乐,慢 màn 很慢,冷 lěng 很冷,热 rè 很热,美 měi 美丽,香 xiāng 香蕉,甜 tián 很甜,远 yuǎn 很远,近 jìn 很近,胖 pàng 很胖,轻 qīng 很轻",
"家里|门 mén 开门,窗 chuāng 窗户,床 chuáng 起床,桌 zhuō 桌子,椅 yǐ 椅子,灯 dēng 开灯,房 fáng 房子,屋 wū 屋子,衣 yī 衣服,鞋 xié 鞋子,帽 mào 帽子,碗 wǎn 饭碗,杯 bēi 杯子,刀 dāo 小刀,伞 sǎn 雨伞,包 bāo 书包,车 chē 汽车",
"吃喝|饭 fàn 米饭,菜 cài 青菜,肉 ròu 牛肉,蛋 dàn 鸡蛋,面 miàn 面条,茶 chá 喝茶,糖 táng 糖果,汤 tāng 喝汤,饿 è 很饿,饱 bǎo 吃饱,渴 kě 口渴,饼 bǐng 饼干,油 yóu 加油,盐 yán 食盐,瓶 píng 瓶子,食 shí 食物,味 wèi 味道",
"手的动作|拿 ná 拿走,放 fàng 放学,打 dǎ 打球,拍 pāi 拍手,拉 lā 拉手,推 tuī 推车,抱 bào 拥抱,洗 xǐ 洗手,穿 chuān 穿衣,找 zhǎo 找到,给 gěi 送给,送 sòng 送礼,买 mǎi 买菜,卖 mài 卖菜,用 yòng 有用,做 zuò 做事,玩 wán 好玩",
"心情|爱 ài 爱心,喜 xǐ 喜欢,欢 huān 欢迎,笑 xiào 大笑,哭 kū 哭了,想 xiǎng 想家,怕 pà 害怕,要 yào 想要,会 huì 学会,能 néng 能干,可 kě 可以,以 yǐ 以后,知 zhī 知道,道 dào 道路,懂 dǒng 懂事,乐 lè 快乐,气 qì 生气",
"地方|国 guó 中国,城 chéng 城市,市 shì 超市,村 cūn 乡村,路 lù 马路,街 jiē 大街,店 diàn 商店,园 yuán 公园,河 hé 小河,海 hǎi 大海,江 jiāng 长江,湖 hú 湖水,桥 qiáo 小桥,楼 lóu 高楼,场 chǎng 广场,院 yuàn 医院,馆 guǎn 图书馆",
"问一问|什 shén 什么,么 me 什么,谁 shuí 是谁,哪 nǎ 哪里,怎 zěn 怎么,为 wèi 为什么,因 yīn 因为,所 suǒ 所以,但 dàn 但是,如 rú 如果,再 zài 再见,又 yòu 又来,只 zhǐ 只有,最 zuì 最好,更 gèng 更好,太 tài 太阳,真 zhēn 真的",
"生活|起 qǐ 起来,睡 shuì 睡觉,觉 jiào 睡觉,醒 xǐng 睡醒,病 bìng 生病,医 yī 医生,药 yào 吃药,疼 téng 头疼,累 lèi 很累,力 lì 力气,干 gān 干净,净 jìng 干净,忙 máng 很忙,住 zhù 住在,回 huí 回家,到 dào 到了,等 děng 等一等",
"数一数|条 tiáo 一条,张 zhāng 一张,块 kuài 一块,把 bǎ 一把,双 shuāng 一双,次 cì 一次,些 xiē 一些,半 bàn 一半,第 dì 第一,加 jiā 加法,减 jiǎn 减法,数 shù 数学,算 suàn 计算,对 duì 对了,错 cuò 错了,元 yuán 一元,钱 qián 零钱",
"天气|阳 yáng 太阳,光 guāng 阳光,空 kōng 天空,晴 qíng 晴天,阴 yīn 阴天,雷 léi 打雷,冰 bīng 冰块,沙 shā 沙子,泥 ní 泥土,波 bō 水波,浪 làng 海浪,岛 dǎo 小岛,森 sēn 森林,洞 dòng 山洞,亮 liàng 月亮,暗 àn 黑暗,彩 cǎi 彩虹",
"玩乐|船 chuán 小船,机 jī 飞机,汽 qì 汽车,票 piào 车票,球 qiú 皮球,琴 qín 钢琴,歌 gē 唱歌,唱 chàng 唱歌,舞 wǔ 跳舞,戏 xì 游戏,游 yóu 游泳,泳 yǒng 游泳,棋 qí 下棋,图 tú 图画,片 piàn 图片,影 yǐng 电影,视 shì 电视",
"人物|友 yǒu 朋友,朋 péng 朋友,男 nán 男孩,孩 hái 孩子,叔 shū 叔叔,姨 yí 阿姨,阿 ā 阿姨,王 wáng 国王,公 gōng 公园,主 zhǔ 公主,民 mín 人民,工 gōng 工人,农 nóng 农民,兵 bīng 士兵,客 kè 客人,自 zì 自己,己 jǐ 自己",
"礼貌|请 qǐng 请进,谢 xiè 谢谢,您 nín 您好,见 jiàn 再见,叫 jiào 叫做,名 míng 名字,告 gào 告诉,诉 sù 告诉,话 huà 说话,语 yǔ 语言,讲 jiǎng 讲话,念 niàn 想念,信 xìn 写信,帮 bāng 帮助,助 zhù 帮助,让 ràng 让开,进 jìn 请进",
"方向|出 chū 出来,入 rù 入口,过 guò 过来,从 cóng 从前,向 xiàng 方向,方 fāng 地方,边 biān 旁边,旁 páng 旁边,间 jiān 房间,正 zhèng 正在,直 zhí 一直,平 píng 平安,安 ān 安全,全 quán 全部,部 bù 全部,停 tíng 停车,动 dòng 运动",
"比一比|重 zhòng 很重,深 shēn 很深,浅 qiǎn 很浅,宽 kuān 宽大,粗 cū 粗心,细 xì 细心,圆 yuán 圆形,尖 jiān 尖刀,软 ruǎn 柔软,硬 yìng 很硬,湿 shī 潮湿,脏 zāng 很脏,亲 qīn 亲人,忘 wàng 忘记,记 jì 记住,急 jí 着急,静 jìng 安静",
"学习|事 shì 事情,情 qíng 心情,物 wù 动物,体 tǐ 身体,样 yàng 一样,种 zhǒng 种子,意 yì 意思,思 sī 意思,法 fǎ 办法,办 bàn 办法,理 lǐ 道理,作 zuò 作业,业 yè 作业,习 xí 学习,练 liàn 练习,考 kǎo 考试,试 shì 考试",
"干活|带 dài 带来,接 jiē 接人,搬 bān 搬家,提 tí 提水,举 jǔ 举手,指 zhǐ 手指,摸 mō 摸一摸,抓 zhuā 抓住,扫 sǎo 打扫,擦 cā 擦桌子,挂 guà 挂上,养 yǎng 养花,喂 wèi 喂鱼,爬 pá 爬山,追 zhuī 追上,赶 gǎn 赶快,变 biàn 变化",
"一起做|成 chéng 成功,功 gōng 成功,完 wán 完成,始 shǐ 开始,先 xiān 先生,每 měi 每天,件 jiàn 一件,位 wèi 座位,座 zuò 座位,群 qún 一群,队 duì 排队,排 pái 排队,合 hé 合作,共 gòng 一共,化 huà 变化,当 dāng 当然,然 rán 当然",
"毕业|祝 zhù 祝福,福 fú 幸福,幸 xìng 幸福,节 jié 节日,礼 lǐ 礼物,梦 mèng 做梦,棒 bàng 真棒"
];
const THEMES = [], CH = [];
DAYS.forEach((line, d) => {
  const [theme, list] = line.split("|");
  THEMES.push(theme);
  list.split(",").forEach(item => {
    const [c, p, w] = item.split(" ");
    CH.push({ c, p, w, d: d + 1 });
  });
});
