window.CH.push({
id:'clean', part:'三 像工程师那样写', title:'好读的代码：写给半年后的自己',
lead:'代码写一次，会被读几十次。读的人通常是你自己，而你已经忘光了。',
html:String.raw`
<div class="one"><b>一句话</b>好代码的标准是容易看懂、容易修改。名字说清楚意图，函数短小，没有来历不明的数字，相同的规则只写在一个地方。</div>

<h2>同一件事，两种写法</h2>
<py>
def f(l):
    t = 0
    for x in l:
        if x[1] > 30:
            t += x[0] * 1.015
        else:
            t += x[0]
    return t

print(f([(100, 10), (200, 45)]))
</py>
<py>
LATE_AFTER_DAYS = 30
LATE_FEE_RATE = 0.015

def amount_due(amount, days_overdue):
    """超过宽限期的，加收滞纳金。"""
    if days_overdue > LATE_AFTER_DAYS:
        return amount * (1 + LATE_FEE_RATE)
    return amount

def total_due(invoices):
    return sum(amount_due(amount, days) for amount, days in invoices)

print(total_due([(100, 10), (200, 45)]))
</py>
<p>答案一样。第一段你得猜 30 是什么、1.015 是什么；第二段几乎可以念出来。规则改成 45 天时，第二段只改一个地方，而且不会改错。</p>

<h2>命名</h2>
<div class="tw"><table>
<tr><th>不好</th><th>较好</th><th>原因</th></tr>
<tr><td><code>d</code></td><td><code>days_overdue</code></td><td>说明是什么</td></tr>
<tr><td><code>data2</code></td><td><code>unpaid_invoices</code></td><td>编号没有意义</td></tr>
<tr><td><code>flag</code></td><td><code>is_paid</code></td><td>真假值用 is、has、can 开头</td></tr>
<tr><td><code>process()</code></td><td><code>send_reminder()</code></td><td>函数用动词，说出做什么</td></tr>
</table></div>
<p>作用范围越大，名字要越完整。只在两行循环里用的 i、x 没有问题。</p>

<h2>消灭来历不明的数字</h2>
<p>代码中间冒出来的 0.06、86400、3，叫<b>魔法数字</b>。给它们取名字，放在最上面，用全大写表示不会改变。</p>

<h2>不要重复自己</h2>
<p>同一条规则出现在三个地方，总有一天会改漏一个。把它收进一个函数。</p>
<p>但也别走极端：两段代码只是<b>碰巧</b>长得像，将来会朝不同方向改，硬要合并反而麻烦。常用的经验是<b>第三次出现时才合并</b>。</p>

<h2>注释写“为什么”</h2>
<sh>
# 不好：重复了代码已经说的
i = i + 1  # i 加 1

# 好：说明看不出来的原因
time.sleep(1)  # 银行接口规定每秒最多查询一次，超过会被锁一小时
</sh>
<p>代码说明做了<b>什么</b>，注释说明<b>为什么</b>。过时的注释比没有注释更糟，改代码时记得一起改。</p>

<h2>函数的长度</h2>
<p>一个函数最好一眼看得完，大约二十行以内。超过时问自己：能不能用一句不含“然后”的话说明它做什么？说不出来，就是做了太多事。</p>
<p>常见的拆法是<b>读取、计算、输出</b>三段分开。计算的部分不碰文件、不 print，就很容易测试，也能换个地方再用。</p>

<h2>排版交给工具</h2>
<p>空格、换行、引号用单还是双，不值得争论。Python 有公认的风格指南 PEP 8，也有自动排版工具（如 ruff、black），存档时自动整理。</p>
<ex id="refactor"></ex>

<div class="warn"><b>常见误区</b>“写得越短越厉害。”把五步挤成一行，自己得意，别人看十分钟。清楚比聪明重要。Python 自己的设计准则里就有一条：<b>可读性很重要</b>。</div>

<details class="deep"><summary>想再深一点：技术债</summary>
<p>赶时间写的凑合代码，就像借钱：现在得到速度，以后付利息。每次修改都要多花时间，就是利息。</p>
<p>借债不一定错。为了试市场，先做个粗糙的版本，很合理。危险的是<b>不知道自己欠了</b>，或者从来不还。</p>
<p>还债的做法叫<b>重构</b>：不改变外部行为，只改善内部结构。前提是有测试（第 15 章），才敢放心动手。经验法则是：离开营地时，比来的时候干净一点。每次改动，顺手改好附近一个坏名字，长期就差很多。</p>
<p>相反的毛病是<b>过度设计</b>：为了可能永远不会出现的需求，加了一层又一层。先解决眼前的问题，等第二个需求真的来了再调整。</p>
</details>

<div class="three"><b>记住三件事</b><ol>
<li>名字说清楚意图，数字要有名字。</li>
<li>规则只写在一个地方。</li>
<li>注释说明为什么，代码本身说明做什么。</li>
</ol></div>
`});

window.CH.push({
id:'errors', part:'三 像工程师那样写', title:'异常处理：预料得到的意外',
lead:'网络会断，文件会不见，使用者会在年龄栏填“保密”。好程序不是不出错，是出错时仍然体面。',
html:String.raw`
<div class="one"><b>一句话</b>用 try 包住可能出错的那一步，用 except 处理你预料得到、而且知道怎样应对的错误。其余的让它报出来，悄悄吞掉错误是最糟的做法。</div>

<h2>基本写法</h2>
<py>
def to_number(text):
    try:
        return float(text)
    except ValueError:
        return None

for t in ["12.5", "abc", "7"]:
    print(t, "→", to_number(t))
</py>
<p>try 里面一出错，立刻跳到对应的 except，后面的不再执行。没出错，except 就不会执行。</p>

<h2>完整的样子</h2>
<py>
def read_total(filename):
    try:
        f = open(filename, encoding="utf-8")
    except FileNotFoundError:
        print("找不到", filename)
        return 0
    else:
        with f:
            return sum(int(line) for line in f)
    finally:
        print("检查完", filename)

with open("a.txt", "w") as f:
    f.write("10\n20\n")

print(read_total("a.txt"))
print(read_total("b.txt"))
</py>
<ul>
<li><code>else</code>：没有出错才执行。</li>
<li><code>finally</code>：无论如何都执行，用来收尾，例如关闭连线。</li>
</ul>

<h2>三个原则</h2>
<p><b>一、只抓你预料的那一种。</b></p>
<sh>
try:
    price = float(row["price"])
    totl = price * qty        # 打错字
except:                       # 什么都抓
    price = 0
</sh>
<p>这段代码会把打错的变量名也一起吞掉，价格全部变成 0，没有任何提示。要写明 <code>except ValueError</code>。</p>
<p><b>二、try 的范围越小越好。</b>只包住会出错的那一行，才知道错在哪里。</p>
<p><b>三、处理不了，就别抓。</b>让它往上报，由知道该怎么办的那一层处理。</p>

<h2>主动抛出错误</h2>
<py>
def withdraw(balance, amount):
    if amount <= 0:
        raise ValueError("提款金额必须大于 0")
    if amount > balance:
        raise ValueError(f"余额不足：余额 {balance}，要提 {amount}")
    return balance - amount

print(withdraw(100, 30))
try:
    withdraw(100, 500)
except ValueError as e:
    print("失败：", e)
withdraw(100, -5)
</py>
<p>早点发现、大声报错，胜过带着错误的数字继续往下算。错误信息要写给看的人：<b>发生什么、哪一笔、该怎么办</b>。</p>

<h2>自己的错误类型</h2>
<py>
class InsufficientFunds(Exception):
    pass

def pay(balance, amount):
    if amount > balance:
        raise InsufficientFunds(f"还差 {amount - balance}")
    return balance - amount

try:
    pay(50, 80)
except InsufficientFunds as e:
    print("请先充值，", e)
</py>
<p>有了自己的类型，调用的人就能分辨“余额不足”和“程序写错了”，分别处理。</p>

<h2>先检查，还是先做了再说</h2>
<p>两种风格都常见。Python 习惯<b>先做，出错再处理</b>，因为检查和动手之间，情况可能已经改变：刚确认文件存在，下一刻就被别人删了。不过对使用者填的表单，先逐栏检查、一次列出所有问题，体验比较好。</p>
<ex id="safeavg"></ex>
<ex id="validate"></ex>

<div class="warn"><b>常见误区</b><code>except: pass</code>。它让所有错误无声消失，包括你自己打错的字。几个月后发现资料少了三成，没有任何线索。真的要忽略，至少写明是哪一种，并留下记录。</div>

<details class="deep"><summary>想再深一点：重试与退避</summary>
<p>网络错误常常是暂时的，再试一次就好。但不要立刻狂试，对方可能正忙不过来，几千个程序同时重试，会把它压垮。标准做法是<b>每次等久一点</b>：</p>
<py>
import time

attempts = {"n": 0}
def unstable():
    attempts["n"] += 1
    if attempts["n"] < 3:
        raise OSError("连线失败")
    return "成功"

def retry(fn, times=5):
    wait = 1
    for i in range(1, times + 1):
        try:
            return fn()
        except OSError as e:
            if i == times:
                raise
            print(f"第 {i} 次失败（{e}），等 {wait} 秒")
            time.sleep(wait)
            wait *= 2

print(retry(unstable))
</py>
<p>还要想清楚：这个动作<b>重做一次安全吗</b>？查询可以重试；扣款可能第一次其实已经成功，只是回应没有收到。正确的做法是每笔交易带一个唯一编号，对方看到同样的编号就不再扣第二次。这个性质叫<b>幂等</b>。</p>
</details>

<div class="three"><b>记住三件事</b><ol>
<li>写明要抓哪一种错误，范围越小越好。</li>
<li>资料不对就 raise，信息写清楚。</li>
<li>绝不悄悄吞掉错误。</li>
</ol></div>
`});

window.CH.push({
id:'test', part:'三 像工程师那样写', title:'测试：怎样证明它是对的',
lead:'“我试过了，没问题。”试了哪些？改了之后呢？',
html:String.raw`
<div class="one"><b>一句话</b>测试是用代码检查代码：给已知的输入，核对预期的输出。它最大的价值不是现在，而是以后每次修改，几秒钟就知道有没有弄坏别的地方。</div>

<h2>最简单的测试：assert</h2>
<py>
def shipping_fee(weight):
    if weight <= 1:
        return 5
    return 5 + (weight - 1) * 2

assert shipping_fee(1) == 5
assert shipping_fee(3) == 9
assert shipping_fee(0.5) == 5
print("全部通过")
</py>
<p><code>assert 条件</code>：条件成立就继续，不成立就报错。把第二行的 9 改成 10，看看会怎样。</p>

<h2>该测什么</h2>
<ul>
<li><b>正常情况</b>：一两个就够。</li>
<li><b>边界</b>：刚好 0、刚好 1、刚好在分界线上、最大值。</li>
<li><b>空的</b>：空列表、空字符串、None。</li>
<li><b>不该有的</b>：负数、文字、重复。应该报错的，要确认它真的报错。</li>
<li><b>以前出过的错</b>：每修好一个问题，就加一个测试，保证它不会回来。</li>
</ul>
<py>
def average(nums):
    if not nums:
        return 0
    return sum(nums) / len(nums)

def test_average():
    assert average([2, 4]) == 3
    assert average([5]) == 5
    assert average([]) == 0
    assert average([-1, 1]) == 0

test_average()
print("通过")
</py>

<h2>用 pytest</h2>
<p>实际工作中用 <code>pytest</code>。把测试放在 <code>test_</code> 开头的文件里，每个函数也用 <code>test_</code> 开头：</p>
<sh>
# test_fee.py
import pytest
from fee import shipping_fee

def test_heavy_parcel():
    assert shipping_fee(3) == 9

def test_negative_weight_is_rejected():
    with pytest.raises(ValueError):
        shipping_fee(-1)

# 在命令行执行：pytest
</sh>
<p>它会自动找到所有测试、逐个执行，失败时把两边的值都列出来。</p>

<h2>容易测试的代码</h2>
<p>下面这个函数很难测试，因为它自己读文件、自己拿今天的日期、自己显示：</p>
<sh>
def overdue_report():
    data = open("invoices.csv").read()
    today = date.today()
    ...
    print(result)
</sh>
<p>改成“<b>需要的东西传进来，结果交出去</b>”：</p>
<py>
from datetime import date

def days_overdue(due, today):
    return max(0, (today - due).days)

assert days_overdue(date(2026, 12, 1), date(2026, 12, 24)) == 23
assert days_overdue(date(2026, 12, 31), date(2026, 12, 24)) == 0
print("通过")
</py>
<p>今天的日期由外面传入，测试的结果就不会随着日子改变。</p>

<h2>先写测试</h2>
<div class="fig" data-fig="tdd"></div>
<p>有些人习惯先写一个会失败的测试，再写刚好够用的代码让它通过，然后整理。好处是先想清楚“怎样算对”，也不会写出用不到的功能。不必每次都这样，但在修错时特别有用：先写测试重现问题，再修到它通过。</p>
<ex id="writetest"></ex>
<ex id="edge"></ex>

<div class="warn"><b>常见误区</b>追求“覆盖率 100%”。每一行都执行过，不表示每种情况都检查过。一个没有 assert 的测试也能让覆盖率上升。先保护<b>错了会赔钱</b>的部分：金额、日期、权限。</div>

<details class="deep"><summary>想再深一点：测试的分层，以及测不出来的东西</summary>
<ul>
<li><b>单元测试</b>：测一个函数，毫秒级，可以有几千个。</li>
<li><b>集成测试</b>：测几个部分接起来，例如真的写进数据库再读出来。</li>
<li><b>端到端测试</b>：像使用者一样打开网页、点按钮。最真实，也最慢、最容易因为小改动而失败。</li>
</ul>
<p>通常底层多、上层少，像一座金字塔。</p>
<p>另一种思路是<b>性质测试</b>：不写具体答案，而写永远该成立的规则，再用大量随机资料去试：</p>
<py>
import random

def my_sort(a):
    return sorted(a)

for _ in range(200):
    data = [random.randint(-50, 50) for _ in range(random.randint(0, 20))]
    r = my_sort(data)
    assert len(r) == len(data)
    assert all(r[i] <= r[i + 1] for i in range(len(r) - 1))
    assert sum(r) == sum(data)
print("200 组随机资料都符合")
</py>
<p>戴克斯特拉说过，测试能证明有错误，不能证明没有错误。它不能替代想清楚，但能让你想漏的时候早点知道。</p>
</details>

<div class="three"><b>记住三件事</b><ol>
<li>重点测边界、空值和以前出过的错。</li>
<li>需要的东西传进来，结果交出去，就容易测。</li>
<li>修一个错，加一个测试。</li>
</ol></div>
`});

window.CH.push({
id:'classes', part:'三 像工程师那样写', title:'类与对象：把数据和动作绑在一起',
lead:'银行户头有余额，也有存款、提款这些动作。把它们放在一起，就是一个对象。',
html:String.raw`
<div class="one"><b>一句话</b>类是蓝图，对象是照着蓝图做出来的东西。对象带着自己的数据，也知道自己能做什么。当几个函数总是围着同一组数据打转时，就值得写成类。</div>

<h2>第一个类</h2>
<div class="fig" data-fig="cls"></div>
<py>
class Account:
    def __init__(self, owner, balance=0):
        self.owner = owner
        self.balance = balance

    def deposit(self, amount):
        if amount <= 0:
            raise ValueError("存款必须大于 0")
        self.balance += amount

    def withdraw(self, amount):
        if amount > self.balance:
            raise ValueError("余额不足")
        self.balance -= amount

    def __str__(self):
        return f"{self.owner} 的户头，余额 {self.balance}"

a = Account("Ali", 100)
b = Account("Mei")
a.deposit(50)
b.deposit(20)
a.withdraw(30)
print(a)
print(b)
</py>
<ul>
<li><code>__init__</code> 在建立对象时自动执行，设定初始数据。</li>
<li><code>self</code> 是“这个对象自己”。<code>a.deposit(50)</code> 等于 <code>Account.deposit(a, 50)</code>。</li>
<li>a 和 b 各有各的余额，互不影响。</li>
<li><code>__str__</code> 决定 print 时怎样显示。</li>
</ul>

<h2>为什么不用字典就好</h2>
<p>用字典也能存余额，但任何地方都可以写 <code>acc["balance"] = -999</code>。放在类里，<b>规则和数据在一起</b>：要提款就得经过 withdraw，它会检查。这叫<b>封装</b>。</p>
<p>如果只有数据、没有规则和动作，字典或下面的 dataclass 就够了，不必勉强写成类。</p>

<h2>dataclass：省掉重复的部分</h2>
<py>
from dataclasses import dataclass

@dataclass
class Invoice:
    no: str
    client: str
    amount: float
    days: int = 0

    def is_late(self):
        return self.days > 30

inv = Invoice("A001", "明记", 1200, 45)
print(inv)
print(inv.is_late(), inv == Invoice("A001", "明记", 1200, 45))
</py>
<p>它自动写好了初始化、显示和比较。表示“一笔资料”时，这是现在最推荐的写法。</p>

<h2>继承：在原有基础上改一点</h2>
<py>
class Employee:
    def __init__(self, name, salary):
        self.name = name
        self.salary = salary

    def pay(self):
        return self.salary

class Salesperson(Employee):
    def __init__(self, name, salary, sales):
        super().__init__(name, salary)
        self.sales = sales

    def pay(self):
        return super().pay() + self.sales * 0.03

staff = [Employee("Mei", 3000), Salesperson("Raj", 2000, 50000)]
for s in staff:
    print(s.name, s.pay())
</py>
<p>Salesperson <b>是一种</b> Employee，沿用它的一切，只改写 pay。循环里不必问“你是哪一种”，直接叫 <code>s.pay()</code>，每个对象自己知道怎么算。这叫<b>多态</b>。</p>
<p>将来多一种“兼职”，只要新增一个类，循环一个字都不用改。</p>

<h2>组合通常比继承好</h2>
<p>继承用在“<b>是一种</b>”，组合用在“<b>有一个</b>”。汽车有一个引擎，就让汽车对象里面放一个引擎对象，不要让汽车去继承引擎。继承层数一多，要看懂一个方法，得翻五个文件。</p>
<ex id="cart"></ex>
<ex id="shape"></ex>

<div class="warn"><b>常见误区</b>忘了写 self。<code>def deposit(amount)</code> 会得到“takes 1 positional argument but 2 were given”，明明只给了一个，为什么说两个？因为 Python 自动把对象自己当作第一个传进去了。</div>

<details class="deep"><summary>想再深一点：双下划线方法与属性</summary>
<p>以双下划线开头和结尾的方法，让你的对象能配合 Python 的语法：</p>
<py>
class Money:
    def __init__(self, cents):
        self.cents = cents
    def __add__(self, other):
        return Money(self.cents + other.cents)
    def __eq__(self, other):
        return self.cents == other.cents
    def __lt__(self, other):
        return self.cents < other.cents
    def __repr__(self):
        return f"Money({self.cents / 100:.2f})"
    @property
    def dollars(self):
        return self.cents / 100

a, b = Money(1050), Money(299)
print(a + b, a == Money(1050), sorted([a, b]), a.dollars)
</py>
<p>写了 <code>__lt__</code>，sorted 就能排序。<code>@property</code> 让方法用起来像一个栏目，不用加括号。</p>
<p>这里用“分”来存金额，而不是用小数的“元”，原因在第 19 章。</p>
</details>

<div class="three"><b>记住三件事</b><ol>
<li>类把数据和动作放在一起，规则也守在里面。</li>
<li>只存资料用 dataclass，不必什么都写成类。</li>
<li>“是一种”用继承，“有一个”用组合。</li>
</ol></div>
`});

window.CH.push({
id:'modules', part:'三 像工程师那样写', title:'模块与现成的工具：别重新发明轮子',
lead:'读 Excel、画图、发电邮、识别文字，全都有人写好了。程序员的本事，有一半是知道去哪里找。',
html:String.raw`
<div class="one"><b>一句话</b>每个 .py 文件就是一个模块，可以被别的文件拿来用。Python 自带的叫标准库，别人写好放在网上的叫第三方库。用之前看它有没有人维护、可不可靠。</div>

<h2>几种 import</h2>
<py>
import math
from datetime import date, timedelta
import statistics as st

print(math.sqrt(2), math.ceil(4.1))
print(date(2026, 12, 24) + timedelta(days=30))
print(st.mean([3, 5, 10]), st.median([3, 5, 10]))
</py>
<p>不要写 <code>from math import *</code>，它会倒进来一堆名字，之后分不清哪个是哪里来的。</p>

<h2>标准库里的宝物</h2>
<div class="tw"><table>
<tr><th>模块</th><th>用途</th></tr>
<tr><td><code>datetime</code></td><td>日期和时间</td></tr>
<tr><td><code>pathlib</code></td><td>文件和文件夹</td></tr>
<tr><td><code>csv</code>、<code>json</code></td><td>常见的资料格式</td></tr>
<tr><td><code>collections</code></td><td>Counter、defaultdict、deque</td></tr>
<tr><td><code>random</code>、<code>math</code>、<code>statistics</code></td><td>随机、数学、统计</td></tr>
<tr><td><code>re</code></td><td>正则表达式</td></tr>
<tr><td><code>sqlite3</code></td><td>小型数据库，不用安装</td></tr>
<tr><td><code>decimal</code></td><td>精确的小数，适合金额</td></tr>
<tr><td><code>logging</code></td><td>记录日志</td></tr>
</table></div>

<h2>日期计算</h2>
<py>
from datetime import date, timedelta

issued = date(2026, 11, 28)
due = issued + timedelta(days=30)
today = date(2026, 12, 24)

print("到期日", due, due.strftime("%d/%m/%Y"))
print("还有", (due - today).days, "天")
print(due.weekday(), "（0 是星期一）")
print(date.fromisoformat("2026-02-28") + timedelta(days=1))
</py>
<p>日期相减得到间隔，日期加间隔得到日期。闰年、大小月都替你处理好，千万不要自己算。</p>

<h2>第三方库</h2>
<p>在命令行用 <code>pip install 名字</code> 安装。常用的有：</p>
<div class="tw"><table>
<tr><th>想做的事</th><th>常用的库</th></tr>
<tr><td>整理和分析表格</td><td>pandas、polars</td></tr>
<tr><td>读写 Excel</td><td>openpyxl</td></tr>
<tr><td>画图表</td><td>matplotlib、plotly</td></tr>
<tr><td>抓网页、调用接口</td><td>requests、httpx、beautifulsoup4</td></tr>
<tr><td>做网站</td><td>flask、fastapi、django</td></tr>
<tr><td>处理图片、PDF</td><td>pillow、pypdf</td></tr>
<tr><td>机器学习</td><td>scikit-learn、pytorch</td></tr>
</table></div>

<h2>选择之前看四件事</h2>
<ol>
<li><b>最近一次更新</b>是什么时候？几年没动，要小心。</li>
<li><b>多少人用</b>？问题容易找到答案。</li>
<li><b>授权条款</b>。商业用途要确认允许。MIT、BSD、Apache 通常没问题，GPL 有附带条件。</li>
<li><b>名字有没有打错</b>。有人故意用相近的名字放上恶意程序，等你手误安装。</li>
</ol>

<h2>自己的模块</h2>
<p>把 <code>shipping_fee</code> 存在 fee.py，另一个文件就可以写 <code>from fee import shipping_fee</code>。文件最后常见这样一段：</p>
<sh>
def main():
    ...

if __name__ == "__main__":
    main()
</sh>
<p>意思是“直接执行这个文件时才跑 main；被别人 import 时不跑”。这样同一个文件既能当工具用，也能当模块用。</p>
<ex id="due"></ex>
<ex id="dice"></ex>

<div class="warn"><b>常见误区</b>把自己的文件取名为 random.py 或 csv.py。之后 <code>import random</code> 拿到的会是你自己那个文件，出现莫名其妙的错误。避开标准库的名字。</div>

<details class="deep"><summary>想再深一点：怎样读说明文件</summary>
<p>会查资料，比记得住更重要。看一个陌生的库，次序是：</p>
<ol>
<li><b>快速开始</b>（Quickstart）：复制第一个例子，跑起来。</li>
<li><b>教学</b>（Tutorial）：照着做一遍。</li>
<li><b>参考</b>（Reference）：查某个函数有哪些参数，用到才看。</li>
</ol>
<p>在 Python 里可以直接问：<code>help(str.split)</code> 会显示说明，<code>dir("abc")</code> 会列出所有方法。</p>
<p>看函数说明时，先看三样：需要什么参数、交还什么、什么情况会报错。例如 <code>round(number, ndigits=None)</code>，等号表示有默认值，可以不给。</p>
</details>

<div class="three"><b>记住三件事</b><ol>
<li>先找标准库，再找第三方库，最后才自己写。</li>
<li>日期计算一律交给 datetime。</li>
<li>安装前核对名字，看维护情况和授权。</li>
</ol></div>
`});
