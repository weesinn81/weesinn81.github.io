window.CH.push({
id:'lists', part:'二 组织数据', title:'列表：一排东西',
lead:'一个客户用一个变量，一千个客户怎么办？用一个列表。',
html:String.raw`
<div class="one"><b>一句话</b>列表是一排有顺序、可以增减修改的东西，用编号来取。元组和它很像，但建好之后不能改，适合放固定的一组数据。</div>

<h2>建立和取用</h2>
<py>
tasks = ["报价", "送货", "收款"]
print(tasks[0], tasks[-1], len(tasks))

tasks.append("开收据")
tasks.insert(1, "签约")
print(tasks)

tasks[0] = "修改报价"
removed = tasks.pop()
tasks.remove("送货")
print(tasks, "拿走了", removed)
print("收款" in tasks)
</py>
<div class="tw"><table>
<tr><th>想做的事</th><th>写法</th></tr>
<tr><td>加在最后</td><td><code>a.append(x)</code></td></tr>
<tr><td>插在第 i 个位置</td><td><code>a.insert(i, x)</code></td></tr>
<tr><td>接上另一个列表</td><td><code>a.extend(b)</code> 或 <code>a + b</code></td></tr>
<tr><td>拿走最后一个 / 第 i 个</td><td><code>a.pop()</code> / <code>a.pop(i)</code></td></tr>
<tr><td>删掉第一个等于 x 的</td><td><code>a.remove(x)</code></td></tr>
<tr><td>找 x 在哪里</td><td><code>a.index(x)</code></td></tr>
<tr><td>数有几个 x</td><td><code>a.count(x)</code></td></tr>
<tr><td>总和、最小、最大</td><td><code>sum(a)</code>、<code>min(a)</code>、<code>max(a)</code></td></tr>
</table></div>

<h2>切片</h2>
<py>
sales = [120, 85, 230, 40, 195, 60, 310]
print(sales[:3])
print(sales[-3:])
print(sales[::2])
print(sales[::-1])
print("最近三天平均", sum(sales[-3:]) / 3)
</py>
<p>规则和字符串一样。切片<b>产生新的列表</b>，不会改动原来的。</p>

<h2>排序</h2>
<py>
scores = [72, 95, 58, 88]
print(sorted(scores))
print(sorted(scores, reverse=True))
print("原来的没变", scores)

scores.sort()
print("就地排序后", scores)
</py>
<p><code>sorted(a)</code> 交还新的列表，原来的不变；<code>a.sort()</code> 直接改动原来的，交还 None。所以 <code>a = a.sort()</code> 会让 a 变成 None，这是经典的错误。</p>

<h2>一边走一边要编号</h2>
<py>
names = ["Ali", "Mei", "Raj"]
for i, name in enumerate(names, start=1):
    print(i, name)

hours = [8, 6, 7]
for name, h in zip(names, hours):
    print(name, h * 15)
</py>
<p><code>enumerate</code> 同时给编号和内容，<code>zip</code> 把几个列表并排走。初学者常写 <code>for i in range(len(names))</code>，也对，只是比较啰嗦。</p>

<h2>元组：不会变的一组</h2>
<py>
point = (3, 4)
x, y = point
print(x, y)

def min_max(nums):
    return min(nums), max(nums)

low, high = min_max([5, 2, 9])
print(low, high)
</py>
<p>函数交还两个值，其实是交还一个元组，再拆开。坐标、日期、一行固定的资料，适合用元组。想修改它会报错，这正是它的用处：保证不会被不小心改掉。</p>
<ex id="top3"></ex>
<ex id="movavg"></ex>

<div class="warn"><b>常见误区</b>列表有三个东西，最后一个的编号是 2，不是 3。<code>a[len(a)]</code> 一定出错。想拿最后一个，直接写 <code>a[-1]</code>。</div>

<details class="deep"><summary>想再深一点：列表里面长什么样</summary>
<p>列表在内存里是一排连续的格子，每格放一个“地址”，指向真正的东西。所以：</p>
<ul>
<li>用编号取，直接算出位置，<b>不管多长都一样快</b>。</li>
<li>加在最后，几乎总是很快，因为 Python 会预留一些空位。</li>
<li>插在最前面，后面全部要往后搬，列表越长越慢。</li>
<li>用 <code>in</code> 找东西，要从头一个一个比，也是越长越慢。</li>
</ul>
<p>如果常常要从最前面拿走，用 <code>collections.deque</code>；如果常常要查“有没有”，用集合（下一章）。选对容器，往往比改进算法更有效。</p>
</details>

<div class="three"><b>记住三件事</b><ol>
<li>编号从 0 开始，-1 是最后一个。</li>
<li>sorted 交还新的，sort 就地修改并交还 None。</li>
<li>要编号用 enumerate，要并排用 zip。</li>
</ol></div>
`});

window.CH.push({
id:'dicts', part:'二 组织数据', title:'字典与集合：用名字找东西',
lead:'查电话簿不会从第一页翻起。字典让电脑也能直接翻到那一页。',
html:String.raw`
<div class="one"><b>一句话</b>字典存的是“键”和“值”的配对，用键来找值，不管有多少笔都一样快。集合只有键没有值，用来去除重复和比较两组东西。</div>

<h2>字典</h2>
<div class="fig" data-fig="dict"></div>
<py>
stock = {"茶": 20, "咖啡": 5, "糖": 0}
print(stock["茶"])

stock["牛奶"] = 12
stock["咖啡"] += 10
del stock["糖"]
print(stock)
print(len(stock), "茶" in stock)
</py>
<p>键不能重复，再写一次就是覆盖。键通常是文字或数字，值可以是任何东西。</p>

<h2>键不存在时</h2>
<py>
stock = {"茶": 20}
print(stock.get("盐"))
print(stock.get("盐", 0))
print(stock["盐"])
</py>
<p>用中括号去找不存在的键会出错；<code>.get(键, 默认值)</code> 则安静地给默认值。怎么选？<b>不存在代表出了问题</b>，就用中括号，让它报错；<b>不存在很正常</b>，就用 get。</p>

<h2>逐个处理</h2>
<py>
price = {"茶": 2.5, "咖啡": 4.0, "蛋糕": 6.5}
for name, p in price.items():
    print(name, p)

print(list(price.keys()))
print(sum(price.values()) / len(price))
print(max(price, key=price.get))
</py>

<h2>数一数、分组</h2>
<p>这两种写法，在实际工作中会用上几百次：</p>
<py>
orders = [("茶", 3), ("咖啡", 1), ("茶", 2), ("蛋糕", 1), ("咖啡", 4)]

total = {}
for item, qty in orders:
    total[item] = total.get(item, 0) + qty
print(total)

groups = {}
for item, qty in orders:
    groups.setdefault(item, []).append(qty)
print(groups)
</py>
<p>第一段是<b>按类别加总</b>，相当于 Excel 的 SUMIF。第二段是<b>按类别分组</b>：没有这个键就先放一个空列表，再加进去。</p>
<p>标准模块里有更短的写法：</p>
<py>
from collections import Counter, defaultdict

words = "tea coffee tea cake coffee tea".split()
c = Counter(words)
print(c)
print(c.most_common(2))

by_first = defaultdict(list)
for w in ["ant", "bee", "ape", "bat"]:
    by_first[w[0]].append(w)
print(dict(by_first))
</py>

<h2>集合</h2>
<py>
jan = {"Ali", "Mei", "Raj"}
feb = {"Mei", "Raj", "Tan"}
print("两个月都来", sorted(jan & feb))
print("至少来一次", sorted(jan | feb))
print("一月来、二月没来", sorted(jan - feb))
print("去除重复", sorted(set([3, 1, 3, 2, 1])))
</py>
<p>比较两份名单、找出漏掉的、去除重复，用集合只要一个符号。集合没有顺序，要排列就用 sorted。</p>
<ex id="count"></ex>
<ex id="diff"></ex>

<div class="warn"><b>常见误区</b>用 <code>{}</code> 建立空的集合。那是空字典，空集合要写 <code>set()</code>。还有，列表不能当字典的键，因为它会变；改用元组就行。</div>

<details class="deep"><summary>想再深一点：为什么这么快</summary>
<p>字典用的是<b>哈希表</b>。把键丢进一个函数，算出一个数字，再用它决定放在第几格。找的时候再算一次，直接走到那一格，不用从头找。</p>
<p>两个不同的键可能算出同一格，叫<b>碰撞</b>，就往后找下一个空位。格子快满时，Python 会换一张更大的表，全部重放一次。所以平均来说，找一个东西的时间和总数无关。</p>
<p>这也说明了键为什么不能改变：内容变了，算出来的数字也变，就再也找不到原来那一格。</p>
<p>Python 3.7 起，字典会记住加入的顺序。更早的版本不会，读旧代码时留意。</p>
</details>

<div class="three"><b>记住三件事</b><ol>
<li>用键找值，又快又清楚。</li>
<li>加总用 get(键, 0) + 数量，分组用 setdefault。</li>
<li>比较名单、去重用集合。</li>
</ol></div>
`});

window.CH.push({
id:'nested', part:'二 组织数据', title:'一层套一层：真实数据的样子',
lead:'一位客户有姓名、电话、三张发票，每张发票又有五个项目。这样的数据怎样放？',
html:String.raw`
<div class="one"><b>一句话</b>列表套字典、字典套列表，就能表达几乎所有真实的数据。JSON 是把这种结构写成文字的通用格式，网站和程序之间都靠它交换资料。</div>

<h2>一张表 = 一个列表，里面是字典</h2>
<div class="fig" data-fig="nest"></div>
<py>
invoices = [
    {"no": "A001", "client": "明记", "amount": 1200, "paid": True},
    {"no": "A002", "client": "大华", "amount": 850, "paid": False},
    {"no": "A003", "client": "明记", "amount": 430, "paid": False},
]

print(invoices[1]["client"])

unpaid = 0
for inv in invoices:
    if not inv["paid"]:
        unpaid += inv["amount"]
        print(inv["no"], inv["client"], inv["amount"])
print("未收合计", unpaid)
</py>
<p>每个字典是一行，键是栏目的名字。从里往外读：<code>invoices[1]</code> 是第二张发票，再加 <code>["client"]</code> 是它的客户。</p>

<h2>再深一层</h2>
<py>
client = {
    "name": "明记咖啡",
    "contact": {"phone": "012-3456789", "email": "ming@example.com"},
    "invoices": [
        {"no": "A001", "items": [("豆", 3, 45), ("杯", 100, 0.3)]},
        {"no": "A003", "items": [("豆", 5, 45)]},
    ],
}

print(client["contact"]["phone"])
print(client["invoices"][0]["items"][1][0])

for inv in client["invoices"]:
    total = 0
    for name, qty, price in inv["items"]:
        total += qty * price
    print(inv["no"], round(total, 2))
</py>
<p>看不清楚时，一层一层印出来：先印 <code>client["invoices"]</code>，再印 <code>[0]</code>，再往下。不要一口气写一长串，出错了很难知道是哪一层。</p>

<h2>JSON</h2>
<p>JSON 是一种文字格式，长得和 Python 的字典、列表几乎一样。手机应用问服务器“这个客户有哪些订单”，得到的就是一段 JSON。</p>
<py>
import json

data = {"name": "明记", "vip": True, "tags": ["常客", "月结"], "note": None}
text = json.dumps(data, ensure_ascii=False, indent=2)
print(text)
print(type(text))

back = json.loads(text)
print(back["tags"][0])
</py>
<div class="tw"><table>
<tr><th>Python</th><th>JSON</th></tr>
<tr><td>True / False / None</td><td>true / false / null</td></tr>
<tr><td>单引号、双引号都可以</td><td>只能用双引号</td></tr>
<tr><td>可以有注释和多余的逗号</td><td>不可以</td></tr>
</table></div>
<p><code>dumps</code> 把数据变成文字，<code>loads</code> 把文字变回数据，结尾的 s 是 string 的意思。</p>

<h2>该用哪一种</h2>
<ul>
<li>一排同样的东西，顺序重要：<b>列表</b>。</li>
<li>一个东西的几个属性：<b>字典</b>（或第 16 章的类）。</li>
<li>要用编号或姓名快速找到：<b>字典</b>，用编号当键。</li>
<li>固定几个值、不会改：<b>元组</b>。</li>
<li>只关心有没有：<b>集合</b>。</li>
</ul>
<py>
people = [{"id": 7, "name": "Ali"}, {"id": 9, "name": "Mei"}]
by_id = {}
for p in people:
    by_id[p["id"]] = p
print(by_id[9]["name"])
</py>
<p>先花一次功夫，把列表整理成以编号为键的字典，之后每次查找都很快。这个动作叫建立<b>索引</b>。</p>
<ex id="owed"></ex>
<ex id="getdeep"></ex>

<div class="warn"><b>常见误区</b>假设每一笔资料都齐全。真实的资料总会有缺：没有电话、金额是空白、日期格式不同。读取外来资料时用 get，或先检查，别让第 8000 笔的一个空格毁掉整个程序。</div>

<details class="deep"><summary>想再深一点：处理不知道有几层的数据</summary>
<p>公司架构、留言的回复、文件夹，都是“里面可能还有同样的东西”。用一个<b>调用自己</b>的函数最自然，叫<b>递归</b>：</p>
<py>
org = {"name": "总经理", "team": [
    {"name": "销售主管", "team": [{"name": "Ali", "team": []}, {"name": "Mei", "team": []}]},
    {"name": "财务", "team": []},
]}

def show(node, level=0):
    print("  " * level + node["name"])
    for child in node["team"]:
        show(child, level + 1)

def headcount(node):
    return 1 + sum(headcount(c) for c in node["team"])

show(org)
print("共", headcount(org), "人")
</py>
<p>递归有两个要素：<b>什么时候停</b>（没有下属时，循环一次也不会执行），以及<b>每次变小一点</b>。第 21 章会再谈。</p>
</details>

<div class="three"><b>记住三件事</b><ol>
<li>表格就是“列表里放字典”。</li>
<li>JSON 是交换资料的通用文字格式。</li>
<li>常常要查找，就先建一个以编号为键的字典。</li>
</ol></div>
`});

window.CH.push({
id:'comp', part:'二 组织数据', title:'筛选、转换、排序：更短更清楚的写法',
lead:'“挑出未付款的，按金额从大到小排，只要客户名字。”这句话可以写成一行。',
html:String.raw`
<div class="one"><b>一句话</b>推导式把“建一个空列表、循环、判断、加进去”四步合成一行。配合 sorted 的 key，就能完成大部分资料整理。写得短的前提是仍然读得懂。</div>

<h2>列表推导式</h2>
<py>
nums = [3, 8, 5, 12, 7]

doubled = []
for n in nums:
    if n > 4:
        doubled.append(n * 2)
print(doubled)

print([n * 2 for n in nums if n > 4])
</py>
<p>读法：“<b>要什么</b>，<b>从哪里来</b>，<b>什么条件</b>”。两段完全等价。</p>
<div class="fig" data-fig="comp"></div>
<py>
names = ["  ali", "MEI ", "raj"]
print([n.strip().title() for n in names])

price = {"茶": 2.5, "咖啡": 4.0}
print({k: round(v * 1.1, 2) for k, v in price.items()})
print({len(w) for w in ["a", "bb", "cc"]})
</py>
<p>换成大括号，就能建立字典和集合。</p>

<h2>sum、any、all 搭配使用</h2>
<py>
invoices = [
    {"client": "明记", "amount": 1200, "days": 5},
    {"client": "大华", "amount": 850, "days": 95},
    {"client": "小林", "amount": 430, "days": 40},
]
print("合计", sum(i["amount"] for i in invoices))
print("逾期 30 天以上", sum(i["amount"] for i in invoices if i["days"] > 30))
print("笔数", sum(1 for i in invoices if i["days"] > 30))
print("有没有超过 90 天", any(i["days"] > 90 for i in invoices))
print("全部都超过 0", all(i["amount"] > 0 for i in invoices))
</py>

<h2>用 key 决定怎样排</h2>
<py>
people = [("Ali", 32), ("Mei", 28), ("Raj", 32), ("Ben", 28)]
print(sorted(people, key=lambda p: p[1]))
print(sorted(people, key=lambda p: p[1], reverse=True))
print(sorted(people, key=lambda p: (-p[1], p[0])))
print(max(people, key=lambda p: p[1]))
</py>
<p>key 是一个函数，对每个东西算出“用什么来比”。第三行交出一个元组：先比年龄（加负号变成从大到小），一样的再比名字。这是同时按两个栏目、一升一降排序的标准做法。</p>
<p>Python 的排序是<b>稳定</b>的：比较结果相同的，会保持原来的先后。</p>

<h2>串起来</h2>
<py>
invoices = [
    {"client": "明记", "amount": 1200, "paid": False},
    {"client": "大华", "amount": 850, "paid": True},
    {"client": "小林", "amount": 2430, "paid": False},
    {"client": "福记", "amount": 90, "paid": False},
]
unpaid = [i for i in invoices if not i["paid"]]
unpaid.sort(key=lambda i: i["amount"], reverse=True)
top = [f"{i['client']}（{i['amount']}）" for i in unpaid[:2]]
print("、".join(top))
</py>
<p>一步一行，每一步的变量有清楚的名字。硬要挤成一行也做得到，但三个月后你会恨自己。</p>
<ex id="clean"></ex>
<ex id="rank"></ex>

<div class="warn"><b>常见误区</b>用推导式做“动作”，例如 <code>[print(x) for x in a]</code>。推导式的目的是<b>建立一个新的集合</b>。只是想对每个东西做一件事，用普通的 for。</div>

<details class="deep"><summary>想再深一点：生成器，一次只拿一个</summary>
<p><code>[x * x for x in range(10**8)]</code> 会先造出一亿个数，把内存塞满。换成小括号，就变成<b>生成器</b>，要一个才算一个：</p>
<py>
squares = (x * x for x in range(1, 6))
print(next(squares), next(squares))
print(sum(squares))
print(sum(squares))
</py>
<p>最后一行是 0，因为生成器只能走一次，前面已经走完了。</p>
<p>处理很大的文件时，一行一行读、一行一行处理，内存就不会爆。真正的 Python 还可以用 <code>yield</code> 自己写生成器，这里的练习环境没有支持。</p>
</details>

<div class="three"><b>记住三件事</b><ol>
<li>推导式：要什么、从哪来、什么条件。</li>
<li>sorted 的 key 交出一个用来比较的值，元组可以比多个栏目。</li>
<li>短到看不懂，就拆成几行。</li>
</ol></div>
`});

window.CH.push({
id:'files', part:'二 组织数据', title:'文件与 CSV：让资料留下来',
lead:'程序一结束，变量就全部消失。要留下来，得写进文件。',
html:String.raw`
<div class="one"><b>一句话</b>用 with open 打开文件，读完自动关上。CSV 是最通用的表格格式，Excel 可以开。读进来全是文字，记得转换类型。</div>
<p class="cap">这里的文件存在网页的内存里，不会碰到你电脑上的任何文件，每次运行都从头开始。</p>

<h2>写入和读取</h2>
<py>
with open("notes.txt", "w", encoding="utf-8") as f:
    f.write("第一行\n")
    f.write("第二行\n")

with open("notes.txt", "a", encoding="utf-8") as f:
    f.write("第三行\n")

with open("notes.txt", encoding="utf-8") as f:
    for line in f:
        print("读到", line.strip())
</py>
<div class="tw"><table>
<tr><th>模式</th><th>意思</th></tr>
<tr><td><code>"r"</code></td><td>读取（不写就是它）。文件不存在会报错</td></tr>
<tr><td><code>"w"</code></td><td>写入。<b>原有内容会被清空</b></td></tr>
<tr><td><code>"a"</code></td><td>接在最后面</td></tr>
<tr><td><code>"x"</code></td><td>新建。已经存在就报错，最安全</td></tr>
</table></div>
<p><code>with</code> 会在离开那一段时自动关闭文件，即使中途出错也会。<code>encoding="utf-8"</code> 请每次都写，否则在某些 Windows 电脑上，中文会变成乱码。</p>
<p>每一行的末尾带着换行符 <code>\n</code>，所以读进来通常先 strip。</p>

<h2>CSV</h2>
<p>CSV 是用逗号分隔的文字表格。这里已经准备好一个 <code>sales.csv</code>，先看它的样子：</p>
<py files="sales">
with open("sales.csv", encoding="utf-8") as f:
    print(f.read())
</py>
<p>不要自己用 split(",") 拆，因为内容本身可能有逗号。用 csv 模块：</p>
<py files="sales">
import csv

total = {}
with open("sales.csv", encoding="utf-8", newline="") as f:
    for row in csv.DictReader(f):
        amount = int(row["qty"]) * float(row["price"])
        total[row["item"]] = total.get(row["item"], 0) + amount

for item, amount in sorted(total.items(), key=lambda t: -t[1]):
    print(f"{item}: {amount:,.2f}")
</py>
<p><code>DictReader</code> 用第一行当栏目名，每一行变成一个字典。注意 qty 和 price 读进来都是<b>文字</b>，要用 int、float 转换。</p>

<h2>写出 CSV</h2>
<py files="sales">
import csv

rows = [["item", "total"], ["Tea", 125.0], ["Cake, large", 48.5]]
with open("report.csv", "w", encoding="utf-8-sig", newline="") as f:
    writer = csv.writer(f)
    writer.writerows(rows)

with open("report.csv", encoding="utf-8-sig") as f:
    print(f.read())
</py>
<p>“Cake, large” 自动加上了引号。<code>utf-8-sig</code> 会在文件最前面加一个记号，让 Excel 正确显示中文；<code>newline=""</code> 避免在 Windows 上多出空行。</p>

<h2>真实的资料总是脏的</h2>
<py files="messy">
import csv

good, bad = [], []
with open("messy.csv", encoding="utf-8", newline="") as f:
    for n, row in enumerate(csv.DictReader(f), start=2):
        try:
            amount = float(row["amount"].replace(",", ""))
        except ValueError:
            bad.append((n, row["amount"]))
            continue
        good.append((row["name"].strip().title(), amount))

print("正常", good)
print("有问题的行", bad)
</py>
<p>不要让一笔坏资料毁掉整个程序，也不要悄悄跳过。<b>记下来是哪一行</b>，处理完再告诉使用者。try 和 except 在第 14 章详细解释。</p>
<ex id="csvsum"></ex>
<ex id="logcount"></ex>

<div class="warn"><b>常见误区</b>用 "w" 打开正在使用的资料文件，内容立刻清空，还没写就出错，资料就没了。稳妥的做法是写到<b>新的文件名</b>，确认无误再替换。动手前先备份。</div>

<details class="deep"><summary>想再深一点：Excel、大文件与路径</summary>
<p><b>Excel 文件</b>（.xlsx）不是纯文字，要用第三方库 <code>openpyxl</code>，或用 <code>pandas</code> 一行读进来：</p>
<sh>
import pandas as pd
df = pd.read_excel("sales.xlsx")
print(df.groupby("item")["amount"].sum())
</sh>
<p><b>大文件</b>不要用 read() 一次读完。用 for 一行一行读，10 GB 的日志也只占一点点内存。</p>
<p><b>路径</b>用 <code>pathlib</code>，在 Windows 和 Mac 上都能用：</p>
<sh>
from pathlib import Path
for p in Path("发票").glob("*.pdf"):
    p.rename(p.with_name(p.stem + "_2026.pdf"))
</sh>
<p>这三行就能替整个文件夹的 PDF 改名。先用 print 把新名字印出来检查，确定无误再真的执行。</p>
</details>

<div class="three"><b>记住三件事</b><ol>
<li>with open(…, encoding="utf-8") 是标准写法。</li>
<li>"w" 会清空原有内容。</li>
<li>读进来都是文字，坏资料要记录下来，不要悄悄跳过。</li>
</ol></div>
`});
