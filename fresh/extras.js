// 首页资料、话术、清单、术语、求助
window.PARTS = [
  ['找工作', '从选方向到签下合约'],
  ['步入职场', '新人、薪水单、同事、上司'],
  ['把工作做好', '做事、说话、学习、离开'],
  ['理财规划', '存钱、债务、保障、投资'],
  ['好好生活', '平衡、健康、住处、家人'],
  ['感情与人生', '爱人、朋友、态度、方向']
];

// 首页“你现在卡在哪里”：[句子, 去哪里]
window.STUCK = [
  ['履历投了很多，都没有回音', 'resume'],
  ['明天就要面试，好紧张', 'interview'],
  ['拿到录取，不知道怎么谈薪水', 'offer'],
  ['刚上班，什么都不会', 'first90'],
  ['薪水单上的缩写看不懂', 'rights'],
  ['有个同事让我很不舒服', 'colleagues'],
  ['事情多到做不完', 'boss'],
  ['我犯了一个大错', 'learn'],
  ['想辞职，又不敢', 'move'],
  ['月底总是没钱', 'budget'],
  ['卡债越滚越多', 'debt'],
  ['接到奇怪的电话叫我转钱', 'protect'],
  ['每天下班只剩下累', 'balance'],
  ['跟爸妈讲没两句就吵', 'family'],
  ['觉得大家都跑在我前面', 'attitude']
];

// 首页工具入口：[标题, 说明, 连结, 线路色编号]
window.KIT = [
  ['计算器', '到手薪水、真实时薪、预算、应急金、卡债、复利，共六个。', 'tools', 4],
  ['话术', '谈薪水、提辞职、拒绝烟酒和投资、跟爸妈沟通，六十种情况照着说。', 'phrases', 3],
  ['清单', '面试前、签约前、看房、被裁、结婚前、宝宝出生前，十九张，做一项勾一项。', 'checklists', 4],
  ['情境自测', '一百八十道题，问的是“这时候你会怎么做”。', 'quiz', 1],
  ['生活平衡轮', '两分钟给八个方面打分，看见最近忽略了哪一块。', 'wheel', 5],
  ['术语表', '试用期、EPF、通知期、自付额，一百二十个词用大白话解释。', 'glossary', 6]
];

// 话术：c 类别，s 情境，b 少说，g 可以这样说，w 为什么
window.PHRASES = [
{c:'求职',s:'想请教一位前辈',b:'您好，可以帮我介绍工作吗？',g:'您好，我是今年毕业的小敏，在学校做过两个数据分析专题。看到您在物流业做分析，想请教您二十分钟：您平常一天的工作是怎样的？线上或您公司附近都可以，下周二到四下午我都有空。',w:'问一个具体、容易回答的问题，给出时间，对方比较容易说好。'},
{c:'求职',s:'面试后的感谢讯息',b:'请问有结果了吗？？',g:'王经理您好，谢谢您今天花时间跟我谈。您提到团队正在改善退货流程，我回来想了一下，之前实习时做过类似的整理，附上一页供您参考。期待有机会加入。小敏',w:'当天发，提到一件谈过的具体事情，对方会记得你是谁。'},
{c:'求职',s:'一个多星期没消息，想追问',b:'你们到底要不要录取我？',g:'陈小姐您好，想跟进一下 3 月 4 日行政助理的面试。我对这个职位仍然很有兴趣，请问目前大概的进度如何？需要补充什么资料，我可以马上准备。',w:'问进度，不问结果。追问一次、再隔一周一次就够。'},
{c:'求职',s:'谈起薪',b:'可以高一点吗？我房租很贵。',g:'谢谢您，我很高兴收到这个录取。根据我查到的行情，还有我实习时独立跟过客户的经验，请问 RM3,800 有没有可能？',w:'理由是你带来的价值和行情。说完数字就停，等对方回应。'},
{c:'求职',s:'婉拒一份录取',b:'（消失不回）',g:'李经理您好，谢谢您给我这个机会。考虑之后，我决定接受另一份比较符合我目前方向的工作。这几次面谈让我学到很多，希望以后还有机会合作。',w:'越早说越好，对方还能通知第二人选。这个圈子不大。'},
{c:'职场',s:'听不懂主管交代的事',b:'好的好的。（其实不懂）',g:'我复述一下，看有没有理解错：您要一页的摘要，给业务部看，星期四下班前交，重点放在成本。对吗？',w:'复述一次，比做完重来便宜得多。'},
{c:'职场',s:'手上已经满了，又来一件',b:'我很忙，做不了。',g:'可以的。我手上现在有月报和客户提案，照目前的进度，这周做得完两件。您希望我先放哪一件？',w:'让对方看见全貌，由他决定顺序。'},
{c:'职场',s:'同事常叫你帮忙做他的事',b:'哦……好吧。',g:'今天我要先把自己的报表交出去。你先试做第一部分，明天下午三点我可以帮你看半小时。',w:'帮忙有时间、有范围，也把责任留在他那里。'},
{c:'职场',s:'报告一个坏消息',b:'那个……有一点点小问题……',g:'有一件事要马上让您知道：B 供应商会晚三天交货，会影响星期一的开幕。我想到两个办法，一是从新山仓库先调一半，二是跟客户谈分批送。我倾向第一个，您觉得呢？',w:'状况、影响、选择，三句讲完。'},
{c:'职场',s:'承认自己做错',b:'因为系统很慢，而且没有人告诉我……',g:'是我的错，我把 A 客户的报价寄给了 B。我已经打电话请 B 删除，也补寄了正确的版本。以后寄出前我会请同事看一眼收件人和附件。',w:'先认、再说已经做了什么、最后说怎么防止。讲一次就好。'},
{c:'职场',s:'意见跟主管不同',b:'这样做不行啦。',g:'我照这个方向做没问题。有一点想先提出来：如果不先测试，客户可能收到两封一样的信。要不要留半天测一下？',w:'先表明配合，再说后果，再给办法。'},
{c:'职场',s:'要求加薪',b:'我做很久了，也该加了吧。',g:'这半年我独立带了三个客户，续约金额比去年多两成，也开始带实习生。我查过同类职位的行情，想跟您谈谈把月薪调到 RM4,500。如果现在时机不合适，想请教要做到什么，六个月后可以再谈？',w:'成果、增加的责任、行情、数字。被拒绝也问得到条件。'},
{c:'职场',s:'提辞职',b:'我受不了了，我要走。',g:'谢谢您这一年半的指导，我学到很多。我决定接受另一个机会，照合约的通知期，最后一天会是 3 月 31 日。我会写好交接文件，也可以协助带接手的同事。',w:'感谢、决定、日期、交接。原因讲一句就够。'},
{c:'职场',s:'有人对你开黄色玩笑或乱碰你',b:'（笑笑带过）',g:'请不要这样讲，我不舒服。这是工作场合。',w:'短、清楚、不用解释。说不出口也不是你的错，离开现场，记下时间地点，再找人事部或信得过的人。'},
{c:'金钱',s:'朋友向你借钱，你不想借',b:'我最近也很紧啦……（然后他继续问）',g:'这个忙我帮不上，我给自己定了规矩，不跟朋友有金钱往来。不过我可以陪你一起看看，有没有别的办法。',w:'规矩是对所有人的，不是针对他，也不留讨价还价的空间。'},
{c:'金钱',s:'有人请你当担保人',b:'让我考虑看看。',g:'谢谢你信任我，但是我不替任何人做担保，家人也一样。这件事我帮不了。',w:'担保等于他不还就你还。当场说清楚，对两边都好。'},
{c:'金钱',s:'聚餐太贵，不想跟',b:'（硬着头皮去，回家后悔）',g:'这个月预算用完了，这次我不去。下星期要不要来我家煮火锅？',w:'大方讲预算，很多人其实也松一口气。'},
{c:'金钱',s:'接到“警察”或“银行”来电',b:'我没有做啊！你听我解释……',g:'我现在挂断，会自己打官方号码查证。',w:'不解释、不争辩、不按任何键，直接挂。真的机构不会介意你查证。'},
{c:'家人',s:'爸妈催你换“稳定”的工作',b:'你们不懂啦！',g:'我知道你们担心我不稳定。我现在存了四个月的生活费，也给自己定了一年的时间。每个月我会跟你们讲进度，好吗？',w:'先接住担心，再给看得见的安排。'},
{c:'家人',s:'亲戚问薪水、问结婚',b:'关你什么事。',g:'够用啦，谢谢关心。姨妈，您上次说的那个膝盖好一点没有？',w:'短短一句，再把话题还给对方。'},
{c:'家人',s:'想搬出去住，怕父母难过',b:'我受不了住家里了。',g:'我想试着自己住，学会照顾自己。地点离这里半小时，星期天我会回来吃饭。你们要不要这个周末陪我去看房子？',w:'说你要往哪里去，不说你要逃离什么，也让他们参与。'},
{c:'感情',s:'第一次约对方',b:'有空出来玩吗？',g:'你上次说喜欢爵士乐，星期六晚上有一场小型演出，想不想一起去？不方便也没关系。',w:'有内容、有时间，也让对方可以轻松说不。'},
{c:'感情',s:'生气，但想好好谈',b:'你每次都这样！',g:'昨天我等了一个小时，没有收到讯息，我很担心，也有点难过。下次会晚，可以先告诉我吗？',w:'一件事、一个感受、一个请求。'},
{c:'感情',s:'提分手',b:'我们先冷静一阵子吧。（其实是分手）',g:'这段时间我想得很清楚，我想结束这段关系。这不是你做错了哪件事，是我知道自己没办法继续。对不起让你难过。',w:'清楚比模糊善良，不留“也许以后”。'}
];

// 清单
window.LISTS = [
['iv','面试前一天',['用两句话说得出这家公司靠什么赚钱','职位说明每条要求旁边写好一个例子','准备好五个故事，各讲过一遍','想好三个要问对方的问题','查好路线，预留二十分钟','衣服试穿、烫好，鞋子干净','履历印两份，作品或证书存进手机','线上面试：测试麦克风、镜头、光线、网络']],
['ct','签合约之前',['职位和主要工作内容，跟面试说的一样','基本薪和津贴分开写清楚','试用期多久，怎么算通过，能不能延长','试用期内外的通知期，双方是不是一样长','工时、休息日、加班怎么算','年假、病假天数不低于法定标准','培训绑约：多久、赔多少、会不会递减','离职后的限制：范围、地区、时间','口头答应的条件都写进合约或电邮','没有空白栏位，自己拿到一份副本']],
['d1','第一天上班',['身份证件、学历证书正副本','银行户口、公积金、税务号码','紧急联络人资料','笔和小本子','确认报到时间、地点、找谁','中午前记住三个人的名字和负责什么','问清楚：遇到问题先找谁','下班前谢谢带你的人']],
['py','第一次领薪水',['核对基本薪、津贴、出勤天数','登入公积金户口，确认公司有存进去','薪水单存档','设定发薪隔天自动转账去存钱','信用卡设成自动全额还款','记一个月的账','请帮过你的人喝一杯咖啡','拨一点给自己庆祝']],
['mn','每年一次的钱事检查',['应急金够几个月','所有贷款的余额和利率','查一次自己的信用报告','保险保什么、保多少、有没有重复','公积金和保单的受益人填了没有','取消没在用的订阅','收好可以扣税的收据','投资比例有没有偏离太多']],
['rt','看房和签租约',['白天和晚上各去看一次','试过水压、冷气、热水器、插座、电灯','看过天花板、墙角、橱柜底下','核实房东身份和屋主资料','中介的执照查得到','押金多少、什么时候退、什么情况会扣','提早退租怎么算','冷气和漏水由谁修','租约付了印花税，自己有一份','入住当天全屋拍照，包括水电表读数']],
['mv','递辞呈之前',['新工作的合约已经签好，开工日期确定','算好通知期和最后一天','查过剩余年假和花红发放日期','手上有三个月以上的生活费','查过公司医药保险哪天停止，自己的有没有接上','私人档案备份好，公司资料一份都不带','想好一句感谢和一句原因','列好交接清单']],
['sf','家里的安全和文件',['总电闸和水喉总掣的位置','手电筒、急救包、常用药','紧急联络人写在纸上，贴在冰箱','997 或 1799 和银行防诈骗热线存进手机，也帮爸妈存','重要户口开了双重验证','身份证、护照、保单、学历证书扫描备份','备用钥匙放在信得过的人那里','知道父母的长期病、用药和过敏']]
];

// 术语 [中文, 外文, 解释]
window.GLOSSARY = [
['试用期','probation','正式转正之前，双方互相观察的几个月。期间一样受雇佣法保护。'],
['转正','confirmation','通过试用期，成为正式员工，通知期和福利通常会跟着改变。'],
['通知期','notice period','离职或被解雇前，要提早多久告诉对方。'],
['代通知金','payment in lieu of notice','不做满通知期，用钱抵。可能是你付给公司，也可能是公司付给你。'],
['基本薪','basic salary','不含津贴、加班费、花红的那一部分。很多计算以它为准。'],
['津贴','allowance','交通、伙食、电话等固定补贴，要看清楚会不会算进公积金和加班费。'],
['花红','bonus','额外奖金。分“合约写明一定给”和“公司酌情决定”两种。'],
['第十三个月薪水','AWS','新加坡常见的年底固定奖金，等于多领一个月，合约有写才算。'],
['佣金','commission','按业绩抽成，要弄清楚怎么算、什么时候发、客户退货会不会倒扣。'],
['雇佣合约','contract of service','你是员工，有年假、病假、公积金。'],
['服务合约','contract for service','你是接案的个体，福利、公积金、税都要自己处理。'],
['主要雇佣条款','KETs','新加坡雇主必须书面给员工的关键条件，例如薪水、工时、假期。'],
['竞业限制','non-compete','限制你离职后去同行上班或做同样生意的条款。'],
['保密协议','NDA','答应不把公司或客户的机密说出去。离职之后仍然有效。'],
['培训绑约','training bond','公司出钱培训，你答应留一段时间，提早走要赔偿。'],
['绩效考核','appraisal','公司定期评估你的表现，常跟加薪和升职挂钩。'],
['关键指标','KPI','用来衡量工作成果的数字，例如每月签下几个客户。'],
['裁员','retrenchment','因为公司缩减或重组而结束聘用，跟个人犯错无关。'],
['公积金（马来西亚）','EPF / KWSP','强制退休储蓄，员工和雇主每月都缴。'],
['公积金（新加坡）','CPF','强制储蓄，分成普通、特别、保健等户口，可用于买房、医疗、退休。'],
['社会保险机构','SOCSO / PERKESO','马来西亚负责工伤、丧失工作能力等保障的机构。'],
['就业保险','EIS / SIP','马来西亚的失业保障，被裁后可以申请津贴和再就业协助。'],
['每月预扣税','PCB / MTD','马来西亚雇主每个月先从薪水扣下的所得税，年度报税时多退少补。'],
['EA 表格','Form EA','马来西亚雇主每年给你的收入总表，报税要用。'],
['课税年','YA','马来西亚的 2026 课税年算的是 2026 年的收入；新加坡的 YA 2026 算的是 2025 年的收入。两地写法差一年。'],
['应税收入','chargeable income','收入减掉各种减免之后，真正拿来算税的数字。'],
['税务减免与回扣','relief / rebate','减免是先把收入变少再算税；回扣是算好税之后直接少付。'],
['到手薪水','net / take-home pay','扣掉公积金、社保和税之后，真正进户口的钱。'],
['应急金','emergency fund','随时拿得出来的现金，够付几个月必要开销。'],
['固定利率','flat rate','整个贷款期都按最初的本金算利息，看起来低，实际比较贵。'],
['实际利率','EIR / effective rate','把还款方式算进去之后真正的年利率。比较贷款要看这个。'],
['最低还款','minimum payment','信用卡每月至少要还的数目。只还这个，利息会一直滚。'],
['先买后付','BNPL','分几期付款的消费贷款。常说零利息，迟还要罚款。'],
['信用报告','CCRIS / CTOS / CBS','记录你借钱还钱情况的报告，银行批贷款会看。'],
['担保人','guarantor','借钱的人不还，就由你来还的那个人。'],
['大耳窿','loan shark','非法放贷，利息极高，会骚扰借款人和家人。'],
['冷静期','free-look / cooling-off period','买了保单之后可以反悔、拿回保费的一小段时间。'],
['综合健保计划','Integrated Shield Plan','新加坡在终身健保之上加买的私人医疗保险。'],
['投资联结保单','ILP','把保险和投资绑在一起的产品，费用较多，买之前要看清楚。'],
['受益人／提名','nominee','你不在之后，公积金或保险金交给谁。'],
['复利','compound interest','赚到的利息留着，明年一起再赚利息。'],
['通货膨胀','inflation','物价慢慢上涨，同样的钱买到的东西变少。'],
['指数基金','index fund','照着一个市场指数，一次买进许多公司的基金，费用通常较低。'],
['交易所基金','ETF','可以像股票一样在交易所买卖的基金，很多是指数基金。'],
['定期定额','DCA','固定时间投入固定金额，不去猜高低点。'],
['分散','diversification','不把钱全部放在同一个地方，降低一次亏光的机会。'],
['一次性密码','OTP','确认交易用的临时密码。任何人问你要，都是骗子。'],
['人头户口','mule account','借给别人收赃款的银行户口。出借的人会有刑事责任。'],
['职业倦怠','burnout','长期工作压力没有处理好，变得精力耗尽、冷漠、觉得做什么都没用。'],
['STAR 说故事法','Situation, Task, Action, Result','处境、任务、行动、结果，回答面试经验题的四步。']
];

window.HELP = `
<h2>马上需要帮忙</h2>
<div class="tw"><table>
<tr><th>情况</th><th>马来西亚</th><th>新加坡</th></tr>
<tr><td>生命危险、火警</td><td>999</td><td>995（救护车、消防）<br>999（警察）</td></tr>
<tr><td>心里很难受，想找人说话</td><td>Befrienders KL 03-7627 2929（24 小时）<br>Talian HEAL 15555（早上 8 点至午夜）</td><td>SOS 1767（24 小时）<br>全国心理健康热线 1771（24 小时）</td></tr>
<tr><td>被骗钱</td><td>先打银行，再打 997（24 小时）</td><td>先打银行；查证打 1799（24 小时）</td></tr>
<tr><td>家庭暴力、被骚扰</td><td>Talian Kasih 15999（24 小时）</td><td>1800-777-0000（24 小时）</td></tr>
</table></div>
<h2>工作和金钱的官方机构</h2>
<div class="tw"><table>
<tr><th>事情</th><th>马来西亚</th><th>新加坡</th></tr>
<tr><td>薪水、假期、解雇</td><td>劳工局 JTKSM<br>工业关系局（不合理解雇）</td><td>人力部 MOM<br>TADM（索偿）<br>TAFEP（歧视、骚扰）</td></tr>
<tr><td>公积金</td><td><a href="https://www.kwsp.gov.my" rel="noopener">kwsp.gov.my</a></td><td><a href="https://www.cpf.gov.sg" rel="noopener">cpf.gov.sg</a></td></tr>
<tr><td>工伤、失业</td><td><a href="https://www.perkeso.gov.my" rel="noopener">perkeso.gov.my</a></td><td><a href="https://www.wsg.gov.sg" rel="noopener">wsg.gov.sg</a></td></tr>
<tr><td>所得税</td><td><a href="https://www.hasil.gov.my" rel="noopener">hasil.gov.my</a></td><td><a href="https://www.iras.gov.sg" rel="noopener">iras.gov.sg</a></td></tr>
<tr><td>还不起债</td><td>AKPK</td><td>Credit Counselling Singapore</td></tr>
<tr><td>查投资公司有没有牌照</td><td>证券监督委员会 SC</td><td>金融管理局 MAS</td></tr>
</table></div>
<h2>数字从哪里来</h2>
<ul>
<li>马来西亚公积金缴率、工时、年假、病假：<a href="https://www.malaysia.gov.my/en/topics/labour-law" rel="noopener">马来西亚政府网站</a>；加班费和病假分段另参考 <a href="https://dnh.com.my/guide-to-malaysian-employment-law/" rel="noopener">Donovan &amp; Ho 的雇佣法指南</a>。</li>
<li>SOCSO、LINDUNG 24 Jam、EIS：<a href="https://www.thestar.com.my/news/nation/2026/06/01/enhanced-perkeso-protection-kicks-in-eligible-workers-automatically-enrolled" rel="noopener">The Star 2026 年 6 月报道</a>及 PERKESO 缴费表。</li>
<li>最低薪金 2027 年 6 月起 RM2,000：<a href="https://www.thestar.com.my/news/nation/2026/10/09/budget-2027-minimum-wage-to-rise-to-rm2000-from-june-2027-says-anwar" rel="noopener">The Star 2026 年 10 月报道</a>。</li>
<li>马来西亚所得税级别与 2027 年度预算案建议：<a href="https://www.pwc.com/my/en/publications/mtb/personal-income-tax.html" rel="noopener">PwC 2026/2027 税务手册</a>。</li>
<li>马来西亚通知期：<a href="https://www.aseanbriefing.com/news/termination-laws-and-severance-obligations-in-malaysia/" rel="noopener">ASEAN Briefing</a>；不合理解雇六十天期限：<a href="https://jpp.mohr.gov.my/en/ems-pembuangan-kerja-seksyen-20/" rel="noopener">工业关系局</a>；裁员福利：<a href="https://jtksm.mohr.gov.my/en/frequently-asked-questions/employees-retrenchment" rel="noopener">劳工局</a>；EIS 津贴：<a href="https://www.stashaway.my/r/eis-employment-insurance-system-malaysia" rel="noopener">StashAway</a>、<a href="https://perkeso.gov.my/uncategorised/925-employment-insurance-system.html" rel="noopener">PERKESO</a>。</li>
<li>2026 年 6 月起的汽车贷款新规则：<a href="https://www.thestar.com.my/news/nation/2026/05/31/fairer-savings-clearer-car-loan-costs-under-new-hire-purchase-act" rel="noopener">The Star</a>；雇佣合约印花税：<a href="https://dnh.com.my/stamp-duty-legal-update-stamping-submission-on-employment-contracts-and-exempt-instruments/" rel="noopener">Donovan &amp; Ho</a>；报税期限：<a href="https://www.hasil.gov.my/en/individual/individual-life-cycle/income-declaration/itrf-deadlines/" rel="noopener">LHDN</a>；MediAsas：<a href="https://www.malaymail.com/news/malaysia/2026/11/13/mediasas-what-malaysians-need-to-know-about-the-new-basic-medical-insurance-plan/242126" rel="noopener">Malay Mail</a>。</li>
<li>新加坡失业支援：<a href="https://skillsfuture.gov.sg/jobseeker-support" rel="noopener">SkillsFuture</a>；追讨薪水期限：<a href="https://www.tal.sg/tadm/Know-your-options" rel="noopener">TADM</a>；反暴力热线：<a href="https://www.msf.gov.sg/what-we-do/break-the-silence/get-help/i-want-to-report-domestic-violence" rel="noopener">MSF</a>。</li>
<li>新加坡公积金缴率：<a href="https://www.cpf.gov.sg/member/infohub/news/news-releases/cpf-related-changes-taking-place-in-2026-what-you-need-to-know" rel="noopener">CPF 局</a>；通知期：<a href="https://www.mom.gov.sg/employment-practices/termination-of-employment/termination-with-notice" rel="noopener">MOM</a>；税率：<a href="https://www.iras.gov.sg/taxes/individual-income-tax/basics-of-individual-income-tax/tax-residency-and-tax-rates/individual-income-tax-rates" rel="noopener">IRAS</a>。</li>
<li>毕业生薪水：<a href="https://www.dosm.gov.my/portal-main/release-content/graduates-statistics-2025" rel="noopener">马来西亚统计局 2025 年毕业生统计</a>；<a href="https://www.humanresourcesonline.net/median-starting-salaries-of-fresh-graduates-from-nus-ntu-smu-sit-suss-sutd-in-2025" rel="noopener">新加坡六所大学 2025 年联合就业调查</a>。</li>
<li>存款保障：<a href="https://www.pidm.gov.my/general/faqs/deposit-insurance-system" rel="noopener">PIDM</a>、<a href="https://www.moneysense.gov.sg/understanding-deposit-insurance/" rel="noopener">MoneySense</a>；信用卡利率：<a href="https://ringgitplus.com/en/guides/credit-card-tiered-interest-rates-and-how-to-pay-less/" rel="noopener">RinggitPlus</a>、<a href="https://www.dbs.com.sg/personal/support/card-charges-and-fees-finance-charge.html" rel="noopener">DBS</a>。</li>
<li>EPF 2025 年派息：<a href="https://www.thestar.com.my/news/nation/2026/03/01/rm796bil-windfall-for-epf-members" rel="noopener">The Star</a>；CPF 利率：<a href="https://www.cpf.gov.sg/interestrate" rel="noopener">CPF 局</a>。</li>
</ul>
<p class="fine">没有列在这里的做法和建议，是常见的职场与生活经验整理，没有统一标准。规定会改，办事前请看官方网站的最新版本。</p>`;
