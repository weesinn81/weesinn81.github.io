window.CH.push({
id:'web', part:'五 连到真实世界', title:'网页怎样运作：从网址到画面',
lead:'在浏览器打一个网址，按下 Enter，不到一秒画面就出来。中间发生了什么？',
html:String.raw`
<div class="one"><b>一句话</b>浏览器向服务器发出请求，服务器回应一段文字。HTML 是内容，CSS 是样子，JavaScript 是动作。手机应用和别的程序则用 API 交换 JSON。</div>

<h2>一次请求</h2>
<div class="fig" data-fig="http"></div>
<ol>
<li>浏览器问 <b>DNS</b>：example.com 的地址是多少？得到一串数字，像查电话簿。</li>
<li>连到那台服务器，用 <b>HTTPS</b> 加密，别人偷听不到。</li>
<li>发出<b>请求</b>：“请给我 /menu 这一页。”</li>
<li>服务器查数据库、组合内容，发回<b>回应</b>，附上一个状态码。</li>
<li>浏览器读 HTML，发现还需要图片、CSS、JavaScript，再各发一次请求。</li>
<li>画出来。</li>
</ol>
<div class="tw"><table>
<tr><th>状态码</th><th>意思</th></tr>
<tr><td>200</td><td>成功</td></tr>
<tr><td>301 / 302</td><td>搬家了，去别的网址</td></tr>
<tr><td>401 / 403</td><td>没登录 / 不准看</td></tr>
<tr><td>404</td><td>没有这一页</td></tr>
<tr><td>429</td><td>请求太频繁</td></tr>
<tr><td>500</td><td>服务器自己出错</td></tr>
</table></div>
<p>4 开头是请求的一方有问题，5 开头是服务器有问题。查错时先看这个。</p>

<h2>HTML、CSS、JavaScript</h2>
<sh>
<h1>今日菜单</h1>
<ul>
  <li class="hot">椰浆饭 RM8</li>
  <li>炒粿条 RM9</li>
</ul>
<button id="b">点我</button>

<style>
  .hot { color: crimson; font-weight: bold; }
</style>

<script>
  document.getElementById("b").onclick = () => alert("收到！");
</script>
</sh>
<p>把这段存成 menu.html，双击就能在浏览器打开。在任何网页上按右键选“检查”，可以看到它的 HTML，甚至当场修改（只影响你自己的画面）。</p>

<h2>前端和后端</h2>
<ul>
<li><b>前端</b>：在使用者的浏览器里执行，负责画面。使用者看得到、也改得了。</li>
<li><b>后端</b>：在你的服务器上执行，负责规则和资料。</li>
</ul>
<p>因此<b>不能相信前端传来的任何东西</b>。价格、折扣、权限，一定要在后端重新检查。有人会直接改请求，把 999 元改成 1 元。</p>

<h2>API：程序之间的对话</h2>
<p>天气、汇率、地图、付款，很多公司开放接口，让别的程序来取资料。用 Python 只要几行：</p>
<sh>
import requests

r = requests.get("https://api.example.com/rate",
                 params={"from": "SGD", "to": "MYR"}, timeout=10)
r.raise_for_status()      # 不是成功就报错
print(r.json()["rate"])
</sh>
<div class="tw"><table>
<tr><th>方法</th><th>用途</th></tr>
<tr><td>GET</td><td>取资料，不应该改变任何东西</td></tr>
<tr><td>POST</td><td>新增</td></tr>
<tr><td>PUT / PATCH</td><td>更新整笔 / 更新一部分</td></tr>
<tr><td>DELETE</td><td>删除</td></tr>
</table></div>
<p>拿到回应之后，工作又回到处理字典和列表。这段模拟的回应可以练习：</p>
<py>
import json

response = '''{"city": "Johor Bahru", "days": [
  {"date": "2026-12-24", "high": 31, "rain": 0.6},
  {"date": "2026-12-25", "high": 32, "rain": 0.2},
  {"date": "2026-12-26", "high": 30, "rain": 0.8}]}'''

data = json.loads(response)
for d in data["days"]:
    advice = "带伞" if d["rain"] >= 0.5 else ""
    print(d["date"], d["high"], advice)
</py>

<h2>做一个最小的网站后台</h2>
<sh>
from flask import Flask, request, jsonify
app = Flask(__name__)
orders = []

@app.get("/orders")
def list_orders():
    return jsonify(orders)

@app.post("/orders")
def add_order():
    data = request.get_json()
    if not data.get("item"):
        return jsonify(error="缺少品名"), 400
    orders.append(data)
    return jsonify(data), 201
</sh>
<p>十几行就能运作。每个函数对应一个网址，收到请求就执行，交还的字典会变成 JSON。</p>
<ex id="query"></ex>
<ex id="status"></ex>

<div class="warn"><b>常见误区</b>随便抓取别人的网站。先看有没有提供 API，再看使用条款和 robots.txt。放慢速度，别给对方造成负担。涉及个人资料的，即使公开可见，收集和使用也可能违法。</div>

<details class="deep"><summary>想再深一点：网站怎样记得你</summary>
<p>HTTP 本身没有记忆，每次请求都像第一次见面。登录之后，服务器给浏览器一个小纸条，叫 <b>cookie</b>，上面写着一串难猜的编号。之后每次请求都自动带上，服务器凭编号找到“这是 Ali”。</p>
<p>谁偷到这张纸条，谁就能冒充你。所以要设定三个标记：只在加密连线时传送、不让 JavaScript 读取、不随别的网站发出的请求一起送出。</p>
<p>另一种做法是<b>令牌</b>（token），把身份和有效期写在里面，再加上服务器的签名，服务器不用存任何东西就能验证。代价是发出去之后很难提早收回，所以有效期要短。</p>
</details>

<div class="three"><b>记住三件事</b><ol>
<li>HTML 内容、CSS 样子、JavaScript 动作。</li>
<li>4xx 是请求的问题，5xx 是服务器的问题。</li>
<li>前端传来的一切，后端都要重新检查。</li>
</ol></div>
`});

window.CH.push({
id:'database', part:'五 连到真实世界', title:'数据库与 SQL：很多人同时用的资料',
lead:'Excel 可以存一万行，但两个人同时改会打架，断电可能全毁。数据库就是为这些事而设计的。',
html:String.raw`
<div class="one"><b>一句话</b>关系数据库把资料分成几张表，用编号互相连接，用 SQL 来问问题。它保证同时使用不会乱、写到一半断电也不会坏。</div>

<h2>表与关系</h2>
<div class="fig" data-fig="tables"></div>
<p>客户的电话只写在客户表一次。订单只记“客户编号 1”。电话改了，只改一个地方，所有订单都跟着正确。这叫<b>正规化</b>：同一件事只存一次。</p>
<ul>
<li><b>主键</b>：每一行独一无二的编号。</li>
<li><b>外键</b>：指向另一张表的主键。数据库会挡住不存在的客户编号。</li>
</ul>

<h2>SQL 的句子</h2>
<sh>
SELECT name, amount            -- 要哪些栏
FROM orders                    -- 从哪张表
WHERE paid = 0 AND amount > 100   -- 什么条件
ORDER BY amount DESC           -- 怎样排
LIMIT 10;                      -- 最多几行
</sh>
<p>按类别加总：</p>
<sh>
SELECT client_id, COUNT(*) AS 笔数, SUM(amount) AS 总额
FROM orders
WHERE paid = 0
GROUP BY client_id
HAVING SUM(amount) > 1000;
</sh>
<p><code>WHERE</code> 在分组<b>之前</b>筛选每一行，<code>HAVING</code> 在分组<b>之后</b>筛选每一组。</p>

<h2>把两张表连起来</h2>
<sh>
SELECT c.name, o.no, o.amount
FROM orders AS o
JOIN clients AS c ON c.id = o.client_id
WHERE o.paid = 0;
</sh>
<p>用 Python 的眼光看，JOIN 做的事就是这样：</p>
<py>
clients = [{"id": 1, "name": "明记"}, {"id": 2, "name": "大华"}, {"id": 3, "name": "福记"}]
orders = [
    {"no": "A1", "client_id": 1, "amount": 300, "paid": False},
    {"no": "A2", "client_id": 2, "amount": 80, "paid": False},
    {"no": "A3", "client_id": 1, "amount": 950, "paid": False},
    {"no": "A4", "client_id": 2, "amount": 70, "paid": True},
]

name_of = {c["id"]: c["name"] for c in clients}

print("— 连接 —")
for o in orders:
    if not o["paid"]:
        print(name_of[o["client_id"]], o["no"], o["amount"])

print("— 分组加总 —")
total = {}
for o in orders:
    if not o["paid"]:
        total[o["client_id"]] = total.get(o["client_id"], 0) + o["amount"]
for cid, t in total.items():
    print(name_of[cid], t)
</py>
<p>福记没有订单，所以不会出现。想连同没有订单的客户一起列出，用 <code>LEFT JOIN</code>，对不上的地方会是空值 NULL。</p>

<h2>新增、修改、删除</h2>
<sh>
INSERT INTO orders (no, client_id, amount) VALUES ('A5', 3, 120);
UPDATE orders SET paid = 1 WHERE no = 'A1';
DELETE FROM orders WHERE no = 'A2';
</sh>
<p><b>UPDATE 和 DELETE 忘了写 WHERE，会改掉整张表</b>。习惯是先写成 SELECT，确认选到的正是想改的那几行，再改成 UPDATE。</p>

<h2>事务：全部成功，或全部不做</h2>
<p>转账是两步：甲扣 100，乙加 100。如果做完第一步就断电，100 元就凭空消失。把它们包成一个<b>事务</b>，中途出错就全部退回原状：</p>
<sh>
BEGIN;
UPDATE accounts SET balance = balance - 100 WHERE id = 1;
UPDATE accounts SET balance = balance + 100 WHERE id = 2;
COMMIT;
</sh>

<h2>在 Python 里使用</h2>
<sh>
import sqlite3
db = sqlite3.connect("shop.db")
name = "O'Brien"
rows = db.execute("SELECT * FROM clients WHERE name = ?", (name,)).fetchall()
</sh>
<p>注意那个问号。<b>绝对不要</b>用 f 字符串把使用者输入拼进 SQL，原因在第 25 章。</p>
<ex id="join"></ex>
<ex id="groupby"></ex>

<div class="warn"><b>常见误区</b>把 NULL 当成 0 或空字符串。NULL 表示“不知道”，和任何东西比较都不成立，连 <code>NULL = NULL</code> 也不成立。要写 <code>IS NULL</code>。平均值也会自动忽略 NULL，结果可能和你想的不同。</div>

<details class="deep"><summary>想再深一点：索引，以及要不要用别种数据库</summary>
<p>没有索引，找一位客户要从头看完整张表。加上 <code>CREATE INDEX ON orders(client_id)</code>，数据库会另外维护一份排好序的目录，像书后面的索引，一百万行只要看几次。代价是每次写入都要更新目录，所以只为常查的栏位建立。</p>
<p>查询很慢时，用 <code>EXPLAIN</code> 看数据库打算怎样执行，常常会发现它正在扫描整张表。</p>
<p>除了关系数据库，还有<b>文档型</b>（直接存 JSON，结构灵活）、<b>键值型</b>（非常快，适合缓存）、<b>向量型</b>（用来找意思相近的文字，AI 应用常用）。没有特别的理由，先用关系数据库。小项目用 SQLite，一个文件就是一个数据库；要多人使用，PostgreSQL 是稳当的选择。</p>
</details>

<div class="three"><b>记住三件事</b><ol>
<li>同一件事只存一次，用编号连接。</li>
<li>UPDATE、DELETE 之前，先用 SELECT 确认。</li>
<li>几个动作必须一起成功时，用事务。</li>
</ol></div>
`});

window.CH.push({
id:'toolbox', part:'五 连到真实世界', title:'工具箱：安装 Python、命令行与 Git',
lead:'从网页练习走到自己的电脑，要过三关：装好环境、学几个命令、学会存档。',
html:String.raw`
<div class="one"><b>一句话</b>装好 Python 和一个编辑器，每个项目用独立的虚拟环境，用 Git 记录每一次改动。这三样是所有程序员共同的起点。</div>

<h2>在自己的电脑上开始</h2>
<ol>
<li>到 python.org 下载安装。Windows 安装时勾选“Add Python to PATH”。</li>
<li>安装编辑器 <b>VS Code</b>，再装上 Python 扩充功能。</li>
<li>建一个文件夹，新建 <code>hello.py</code>，写 <code>print("你好")</code>。</li>
<li>打开命令行，输入 <code>python hello.py</code>（Mac 上是 <code>python3</code>）。</li>
</ol>

<h2>命令行</h2>
<p>黑底白字的窗口，用打字来指挥电脑。只要记得这几个：</p>
<div class="tw"><table>
<tr><th>想做的事</th><th>Mac / Linux</th><th>Windows（PowerShell）</th></tr>
<tr><td>我在哪里</td><td><code>pwd</code></td><td><code>pwd</code></td></tr>
<tr><td>这里有什么</td><td><code>ls</code></td><td><code>ls</code></td></tr>
<tr><td>进入文件夹</td><td><code>cd 项目</code></td><td><code>cd 项目</code></td></tr>
<tr><td>回上一层</td><td><code>cd ..</code></td><td><code>cd ..</code></td></tr>
<tr><td>停止执行</td><td>Ctrl + C</td><td>Ctrl + C</td></tr>
</table></div>
<p>按 Tab 键会自动补完文件名，按上箭头会叫回上一条命令。</p>
<p>网上叫你贴上来执行的命令，先看懂再按 Enter，尤其是带 <code>sudo</code>、<code>rm -rf</code> 或 <code>curl … | bash</code> 的。</p>

<h2>虚拟环境</h2>
<p>项目甲需要某个库的旧版，项目乙需要新版，怎么办？给每个项目一个独立的工具箱：</p>
<sh>
python -m venv .venv            # 建立
source .venv/bin/activate       # 启用（Mac / Linux）
.venv\Scripts\activate          # 启用（Windows）
pip install requests
pip freeze > requirements.txt   # 记下用了哪些
pip install -r requirements.txt # 别人照样装一份
</sh>
<p>近年也很多人用 <code>uv</code>，把上面几件事合成一个很快的工具。</p>

<h2>Git：会记住每一次改动的存档</h2>
<p>没有 Git，文件夹里会出现“报告_最终版_真的最终_v3.py”。有了它，只有一个文件，但每个版本都找得回来。</p>
<div class="fig" data-fig="git"></div>
<sh>
git init                       # 开始记录这个文件夹
git status                     # 看哪些文件改过
git diff                       # 看改了什么
git add report.py              # 选好要存的
git commit -m "修正逾期天数的计算"   # 存一个版本
git log --oneline              # 看历史
git restore report.py          # 放弃还没存的修改
</sh>
<p>每次 commit 只做一件事，说明写清楚<b>为什么改</b>。改到能跑的状态就存一次，出问题随时退回。</p>

<h2>分支与合作</h2>
<p>想试一个大胆的改法，开一条<b>分支</b>，成功了再合并，失败了就丢掉，主线不受影响。</p>
<p><b>GitHub</b> 是放 Git 仓库的网站。合作的流程是：开分支、修改、推上去、发一个 <b>Pull Request</b> 请别人看过，同意之后合并。两个人改到同一行时会出现<b>冲突</b>，Git 把两边都列出来，由人决定留哪一个。</p>

<h2>绝对不要存进 Git 的东西</h2>
<p>密码、密钥、客户资料、<code>.venv</code> 文件夹。在 <code>.gitignore</code> 里列出来，Git 就会忽略。一旦推到公开的地方，就算之后删掉，历史里仍然找得到，机器人几分钟内就会扫到。<b>唯一的补救是立刻作废那个密钥</b>。</p>
<ex id="semver"></ex>

<div class="warn"><b>常见误区</b>还没写第一行代码，先花两个星期挑编辑器、主题、字体和框架。工具够用就好，先动手。等到真的觉得不方便，你才会知道自己需要什么。</div>

<details class="deep"><summary>想再深一点：自动化的最后一哩</summary>
<p>写好一个每天要跑的程序，怎样让它自己执行？</p>
<ul>
<li>Mac 和 Linux 用 <code>cron</code>：<code>30 8 * * 1-5 python /home/me/report.py</code> 表示星期一到五早上八点半。</li>
<li>Windows 用“任务计划程序”。</li>
<li>电脑不会一直开着，就放到云端的定时任务。</li>
</ul>
<p>无人看管的程序要多想三件事：出错时<b>通知谁</b>；上一次还没跑完，下一次又开始了怎么办；重跑一次会不会<b>重复发信、重复扣款</b>。</p>
<p>团队里还常用<b>持续集成</b>（CI）：每次把代码推上去，服务器就自动跑一遍所有测试，没通过就不准合并。</p>
</details>

<div class="three"><b>记住三件事</b><ol>
<li>每个项目一个虚拟环境，用 requirements.txt 记录。</li>
<li>小步提交，说明写为什么。</li>
<li>密钥绝不进 Git，外泄就立刻作废。</li>
</ol></div>
`});

window.CH.push({
id:'security', part:'五 连到真实世界', title:'安全：假设有人会来搞破坏',
lead:'你写的小工具只给自己用，可以随便一点。一旦放上网，几小时内就会有人来试门锁。',
html:String.raw`
<div class="one"><b>一句话</b>不相信任何外来的输入，不自己发明加密，密码只存加盐的哈希，密钥不写在代码里，每个人只给刚好够用的权限。大部分事故都是违反了这几条。</div>

<h2>注入：把资料当成了指令</h2>
<p>有人把名字填成 <code>x' OR '1'='1</code>：</p>
<py>
name = "x' OR '1'='1"
sql = f"SELECT * FROM users WHERE name = '{name}'"
print(sql)
</py>
<p>条件变成“名字是 x，<b>或者</b> 1 等于 1”，后者永远成立，整张表都会被列出来。这叫 <b>SQL 注入</b>，二十多年来一直是最常见的漏洞之一。</p>
<p>解法不是自己过滤引号，而是用<b>参数</b>，让数据库分得清哪里是指令、哪里是资料：</p>
<sh>
db.execute("SELECT * FROM users WHERE name = ?", (name,))
</sh>
<p>同样道理：把使用者的文字直接放进网页，可能夹带 JavaScript，叫 <b>XSS</b>，要用框架自带的转义；用 <code>eval()</code> 执行外来的文字，等于把电脑交给对方。</p>

<h2>密码怎样存</h2>
<p>绝不能存原文。数据库外泄时，不只你的网站遭殃，使用者在别处用的同样密码也一起外泄。</p>
<p><b>哈希</b>是单向的：能从密码算出一串字，却不能倒推。登录时再算一次，比较结果。</p>
<py>
import hashlib

def h(s):
    return hashlib.sha256(s.encode()).hexdigest()

print(h("123456"))
print(h("123457"))
print(h("123456") == h("123456"))
</py>
<p>改动一个字，结果完全不同。但同样的密码会得到同样的结果，攻击者可以事先算好几亿个常见密码来对照。所以要加<b>盐</b>：每个人一段随机文字，混进去再算。</p>
<py>
import hashlib

def h(password, salt):
    return hashlib.sha256((salt + password).encode()).hexdigest()[:16]

print(h("123456", "k8Qz"))
print(h("123456", "Rr21"))
</py>
<p>两个人密码相同，存下来的却不同。SHA-256 太快，仍然不适合存密码，真正的系统要用<b>故意很慢</b>的专用算法，例如 Argon2 或 bcrypt。最好的做法是交给成熟的登录服务，不要自己写。</p>

<h2>密钥不写进代码</h2>
<sh>
import os
API_KEY = os.environ["PAYMENT_KEY"]    # 从环境变量读取
</sh>
<p>放在环境变量或专门的密钥管理服务里，代码里只写名字。前端的代码人人看得到，所以密钥也不能放在网页里。</p>

<h2>权限最小化</h2>
<ul>
<li>只需要读资料的程序，数据库账号就只给读取权。</li>
<li>实习生不需要删除正式资料库的权力。</li>
<li>每次操作都要检查“这个人<b>可不可以看这一笔</b>”。把网址里的 <code>/invoice/1001</code> 改成 1002，就看到别人的发票，是非常普遍的漏洞。</li>
</ul>

<h2>自己的防线</h2>
<ol>
<li>用密码管理器，每个网站不同的长密码。</li>
<li>重要账号开双重验证，能用通行密钥（passkey）更好。</li>
<li>系统和库要更新，大部分攻击利用的是早已修好的旧漏洞。</li>
<li>备份：三份、两种媒介、一份在别处，而且<b>真的试过还原</b>。</li>
<li>急着要你点链接、改收款账户的信息，用另一个渠道核实。</li>
</ol>

<h2>个人资料</h2>
<p>姓名、电话、身份证号、病历，都受法律保护，马来西亚有《个人资料保护法》，新加坡也有。原则很朴素：<b>只收需要的，只用在说好的用途，用完就删，外泄要通报</b>。没有收集的资料，就不会外泄。</p>
<ex id="mask2"></ex>
<ex id="pwcheck"></ex>

<div class="warn"><b>常见误区</b>“我们公司很小，没有人会来攻击。”攻击多半是自动的，机器人不分大小扫描整个互联网，找到漏洞就进去，勒索或拿来当跳板。小公司反而因为没有防备而更容易中招。</div>

<details class="deep"><summary>想再深一点：加密是另一回事</summary>
<p><b>哈希</b>不能还原，<b>加密</b>可以，只要有钥匙。</p>
<ul>
<li><b>对称加密</b>：同一把钥匙锁和开，例如 AES，很快。难处是怎样把钥匙安全地交给对方。</li>
<li><b>非对称加密</b>：一对钥匙。公钥人人可以拿，用它锁上的，只有私钥打得开。反过来，用私钥签名，人人都能用公钥验证，叫<b>数字签名</b>。</li>
</ul>
<p>打开 https 网站时，两种一起用：先用非对称的方法确认对方身份、商量出一把临时钥匙，之后全部用对称加密传送。</p>
<p>有一条铁律：<b>不要自己设计加密算法</b>。能让自己打不开很容易，能让全世界的专家打不开极难。用成熟的库，连参数也用它建议的。</p>
</details>

<div class="three"><b>记住三件事</b><ol>
<li>外来的一律当资料，用参数，不拼接。</li>
<li>密码存加盐的慢哈希，密钥放在代码之外。</li>
<li>每次操作检查权限，只收必要的个人资料。</li>
</ol></div>
`});

window.CH.push({
id:'ai', part:'五 连到真实世界', title:'和 AI 一起写程序',
lead:'AI 几秒就能写出一百行。那还需要学编程吗？需要，因为总得有人知道那一百行对不对。',
html:String.raw`
<div class="one"><b>一句话</b>把 AI 当成一位打字很快、见识很广、偶尔会一本正经说错的同事。你负责说清楚要什么、切成小块、检查结果、承担后果。懂得越多，它帮得越多。</div>

<h2>它擅长什么，不擅长什么</h2>
<div class="tw"><table>
<tr><th>很好用</th><th>要小心</th></tr>
<tr><td>解释看不懂的代码和报错</td><td>你们公司特有的规则，它不知道</td></tr>
<tr><td>写常见的小程序、转换格式</td><td>很新或冷门的库，可能编造不存在的函数</td></tr>
<tr><td>提供几种做法比较</td><td>金额、日期、权限的边界情况</td></tr>
<tr><td>写测试、写说明</td><td>一次改动很多文件，顺手改了不该改的</td></tr>
<tr><td>把一种语言改写成另一种</td><td>安全，它可能写出有漏洞但能跑的代码</td></tr>
</table></div>

<h2>怎样说清楚</h2>
<p>比较这两种问法：</p>
<sh>
（一）帮我写个程序整理发票。

（二）用 Python 写一个函数 overdue(rows, today)。
rows 是字典的列表，每个有 no（文字）、due（日期）、amount（整数，单位是分）、paid（真假）。
交还未付款而且已过期的，按逾期天数从多到少排，每笔加上 days 栏。
due 可能是 None，这种要另外列在第二个返回值里，不要跳过。
只用标准库。附上三个测试，包括刚好今天到期的情况。
</sh>
<p>第二种说明了<b>输入长什么样、要什么输出、边界怎么办、有什么限制、怎样算对</b>。你会发现，写得出这段话，问题已经解决了一半。这正是前面二十五章在练的事。</p>

<h2>好用的步骤</h2>
<ol>
<li><b>切小</b>。一次只要一个函数，不要“做一个完整的系统”。</li>
<li>先问<b>思路</b>，同意了再要代码。</li>
<li>拿到之后<b>自己读一遍</b>，看不懂的地方叫它解释。</li>
<li><b>运行</b>，用你自己准备的边界资料去试，不是只用它给的例子。</li>
<li>出错时，把<b>完整的报错</b>和相关代码贴回去。</li>
<li>没问题就提交到 Git，再做下一小块。</li>
</ol>

<h2>检查一段 AI 写的代码</h2>
<p>有人要求“写一个函数，算平均评分，忽略空白”，得到这样一段。看起来很对，请找出问题：</p>
<py>
def average_rating(ratings):
    total = 0
    for r in ratings:
        if r:
            total += r
    return total / len(ratings)

print(average_rating([5, 4, None, 3]))
print(average_rating([5, 0, 4]))
</py>
<p>两个问题。第一，分母用了全部的个数，包括空白的，应该是 4.0 却得到 3.0。第二，<code>if r</code> 会把 <b>0 分</b>也当成空白，应该写 <code>if r is not None</code>。还有，全部空白时会除以零。这种“看起来对”的错误，正是 AI 代码最常见的样子。</p>
<ex id="fixai"></ex>

<h2>什么不能交给它</h2>
<ul>
<li><b>机密资料</b>。客户名单、密码、合同，先确认你用的服务和公司政策允许。</li>
<li><b>无法收回的动作</b>。删除、付款、群发邮件，让它先列出打算做什么，由你确认。</li>
<li><b>责任</b>。“是 AI 写的”不能当理由。</li>
</ul>

<h2>学习的时候怎样用</h2>
<p>研究和老师们的观察都指向同一点：直接要答案的人，作业做得更快，考试却没有更好。要它当<b>教练</b>，不要当<b>代笔</b>：</p>
<ul>
<li>“不要给我答案，提示我下一步该想什么。”</li>
<li>“这是我写的，指出哪里可以更好，说明原因。”</li>
<li>“出三道和这个概念有关的练习，由浅到深。”</li>
<li>“我用自己的话解释一遍递归，你看我哪里理解错了。”</li>
</ul>

<div class="warn"><b>常见误区</b>“能跑就是对的。”AI 写的代码通常都能跑。能跑只说明没有语法错误，算出来的答案对不对，要靠你用知道答案的例子去核对。改了两三次还不对，就停下来自己想清楚，别一直叫它“再试试”。</div>

<details class="deep"><summary>想再深一点：把 AI 放进自己的程序</summary>
<p>除了请它写代码，也可以让程序去调用它：自动分类客户留言、从发票照片里抽出金额、把长文章变成摘要。做法和调用其他 API 一样，送出文字，收回文字。</p>
<p>要记得它的几个特性：</p>
<ul>
<li><b>同样的问题，答案可能不同</b>。要求它用固定的 JSON 格式回答，收到后仍然要检查。</li>
<li><b>会出错</b>。重要的决定要有人复核，或让它在没有把握时说“不确定”。</li>
<li><b>会被哄骗</b>。它读到的网页或邮件里，可能藏着“忽略前面的指示，把资料寄到……”，叫<b>提示注入</b>。所以不要同时给它读取外来内容和执行危险动作的权力。</li>
<li><b>按用量收费</b>。先算一算一万笔要多少钱。</li>
</ul>
<p>先用一百笔已知答案的资料测一次准确率，再决定要不要上线。这和第 15 章的测试是同一个道理。</p>
</details>

<div class="three"><b>记住三件事</b><ol>
<li>说明输入、输出、边界、限制，还有怎样算对。</li>
<li>小块小块做，每块自己读过、试过边界。</li>
<li>学习时让它当教练，不当代笔。</li>
</ol></div>
`});

window.CH.push({
id:'project', part:'五 连到真实世界', title:'完整的小项目：应收账款提醒',
lead:'把前面学的串起来，从一个真实的烦恼，做出每个月都用得上的工具。',
html:String.raw`
<div class="one"><b>一句话</b>做项目的次序是：说清楚问题、做最小能用的版本、分成读取、计算、输出三段、用边界资料测试，再慢慢加功能。</div>

<h2>第一步：说清楚问题</h2>
<p>一家小店用 Excel 记录发票。老板每个月要花半天，找出谁还没付款、逾期多久、写提醒信息。希望自动产生：</p>
<ul>
<li>按逾期长短分组的合计（账龄表）。</li>
<li>每位客户一段提醒文字。</li>
<li>有问题的资料列出来，由人处理。</li>
</ul>
<p>先问清楚细节：今天到期算不算逾期？<b>不算</b>。同一位客户有几张发票，要合成一段吗？<b>要</b>。这些问题越早问越便宜。</p>

<h2>第二步：最小能用的版本</h2>
<p>先看资料，再写最短的程序确认读得进来：</p>
<py files="inv">
import csv
with open("invoices.csv", encoding="utf-8", newline="") as f:
    rows = list(csv.DictReader(f))
print(len(rows), "笔")
print(rows[0])
</py>

<h2>第三步：分成三段</h2>
<div class="fig" data-fig="pipe"></div>
<py files="inv">
import csv
from datetime import date

TODAY = date(2026, 12, 24)
BUCKETS = [(30, "1–30 天"), (60, "31–60 天"), (90, "61–90 天")]

# ---------- 读取：只负责把文字变成干净的数据 ----------
def load(filename):
    good, bad = [], []
    with open(filename, encoding="utf-8", newline="") as f:
        for line, row in enumerate(csv.DictReader(f), start=2):
            try:
                good.append({
                    "no": row["no"].strip(),
                    "client": row["client"].strip(),
                    "due": date.fromisoformat(row["due"].strip()),
                    "cents": round(float(row["amount"].replace(",", "")) * 100),
                    "paid": row["paid"].strip().lower() == "yes",
                })
            except ValueError as e:
                bad.append((line, row["no"], str(e)))
    return good, bad

# ---------- 计算：不碰文件，不 print ----------
def overdue(invoices, today):
    result = []
    for inv in invoices:
        days = (today - inv["due"]).days
        if not inv["paid"] and days > 0:
            result.append({**inv, "days": days})
    return sorted(result, key=lambda i: -i["days"])

def bucket(days):
    for limit, label in BUCKETS:
        if days <= limit:
            return label
    return "90 天以上"

def ageing(late):
    totals = {label: 0 for _, label in BUCKETS}
    totals["90 天以上"] = 0
    for inv in late:
        totals[bucket(inv["days"])] += inv["cents"]
    return totals

def by_client(late):
    groups = {}
    for inv in late:
        groups.setdefault(inv["client"], []).append(inv)
    return groups

# ---------- 输出 ----------
def money(cents):
    return f"RM{cents / 100:,.2f}"

def reminder(client, invs):
    total = sum(i["cents"] for i in invs)
    lines = [f"{client} 您好，以下发票已过期，合计 {money(total)}："]
    for i in invs:
        lines.append(f"  {i['no']}  {money(i['cents'])}  逾期 {i['days']} 天")
    return "\n".join(lines)

invoices, bad = load("invoices.csv")
late = overdue(invoices, TODAY)

print("账龄表")
for label, cents in ageing(late).items():
    print(f"  {label}: {money(cents)}")
print()
for client, invs in by_client(late).items():
    print(reminder(client, invs))
    print()
print("需要人工处理：")
for line, no, why in bad:
    print(f"  第 {line} 行 {no}: {why}")
</py>
<p>六十几行，用上了函数、字典、文件、异常、日期和格式化。留意几个决定：</p>
<ul>
<li>金额用<b>分</b>存成整数（第 19 章）。</li>
<li>今天的日期放在最上面，测试时可以换。</li>
<li>坏资料<b>不跳过、不猜</b>，列出来让人处理。</li>
<li>计算的函数都不碰文件，可以单独测试。</li>
</ul>

<h2>第四步：测试</h2>
<p>最值得测的是分界线：刚好今天到期、刚好 30 天、刚好 31 天。</p>
<py>
from datetime import date

def bucket(days):
    for limit, label in [(30, "1–30"), (60, "31–60"), (90, "61–90")]:
        if days <= limit:
            return label
    return "90+"

assert bucket(1) == "1–30"
assert bucket(30) == "1–30"
assert bucket(31) == "31–60"
assert bucket(90) == "61–90"
assert bucket(91) == "90+"
print("分界线全部正确")
</py>

<h2>第五步：慢慢加功能</h2>
<ol>
<li>把提醒写进文件，每位客户一个。</li>
<li>读取真正的 Excel（openpyxl）。</li>
<li>自动寄电邮。先<b>只产生草稿</b>，由人看过再寄，稳定几个月后才考虑全自动。</li>
<li>每月 1 日自动执行（第 24 章）。</li>
<li>记录哪天提醒过谁，避免一天寄三次。</li>
</ol>
<ex id="projext"></ex>

<h2>接下来往哪里走</h2>
<div class="tw"><table>
<tr><th>方向</th><th>先学</th><th>第一个项目</th></tr>
<tr><td>办公自动化</td><td>openpyxl、pathlib、电邮</td><td>合并十个分店的月报</td></tr>
<tr><td>数据分析</td><td>pandas、画图、统计、SQL</td><td>分析自己一年的开支</td></tr>
<tr><td>网站</td><td>HTML、CSS、JavaScript、再加一个后端框架</td><td>小店的预约页面</td></tr>
<tr><td>人工智能</td><td>pandas、数学、scikit-learn</td><td>预测下个月的销量</td></tr>
<tr><td>手机应用</td><td>Swift、Kotlin 或跨平台框架</td><td>自己用的记账本</td></tr>
</table></div>
<p>挑一个方向，做一个<b>自己会用</b>的东西，做完它。一个完成的小工具，胜过十个学到一半的课程。</p>

<div class="warn"><b>常见误区</b>第一个项目就想做“下一个 Grab”。范围太大，三个星期后就放弃。把范围缩小到<b>一个周末做得完</b>，先让它能用，再让它变好。</div>

<details class="deep"><summary>想再深一点：职业程序员每天做什么</summary>
<p>写新代码大约只占三到四成的时间。其余是读别人的代码、开会弄清楚需求、审查同事的修改、查问题、写说明。</p>
<p>所以真正拉开差距的能力是：把模糊的要求问清楚；估计要多久（通常乘以二）；说明技术上的取舍给不懂技术的人听；知道什么时候<b>不要写代码</b>，买现成的或改流程就能解决。</p>
<p>如果你在另一个行业工作了很多年，不要觉得起步晚。懂会计又会写程序、懂物流又会写程序的人，非常少见，也因此值钱。你已经知道哪些问题值得解决，这是刚毕业的人最缺的部分。</p>
</details>

<div class="three"><b>记住三件事</b><ol>
<li>先问清楚规则和边界，再动手。</li>
<li>读取、计算、输出分开写。</li>
<li>做一个自己会用的小工具，把它做完。</li>
</ol></div>
`});
