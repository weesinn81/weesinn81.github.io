// 正文用 String.raw，代码里的 \n 保持原样。<py> 是可以运行的代码，<ex> 是练习（见 ex.js）。
// 注意：String.raw 里不能出现反引号和 ${
window.CH = window.CH || [];
window.CH.push({
id:'what', part:'一 起步', title:'编程是什么：把步骤讲给不懂变通的人听',
lead:'电脑很快、很听话、从不嫌烦，但它不会猜你的意思。学编程，就是学会把话说清楚。',
html:String.raw`
<div class="one"><b>一句话</b>程序是一串写给电脑的步骤，电脑从第一行做到最后一行，一步不多，一步不少。写程序最难的不是记住语法，而是把模糊的想法拆成清楚的步骤。</div>

<h2>第一个程序</h2>
<p>下面这个框可以直接改、直接运行。先按一次“运行”，再把引号里的字换成你的名字。</p>
<py>
print("你好，世界")
print("我开始学编程了")
</py>
<p><code>print</code> 的意思是“显示出来”。括号里放要显示的东西，文字要用英文引号包住。每一行是一条指令，从上往下执行。</p>

<h2>电脑不会变通</h2>
<p>叫朋友“去买一盒牛奶，如果有鸡蛋，买六个”，他会带回一盒牛奶、六个鸡蛋。有个流传很久的笑话说，程序员会带回六盒牛奶。电脑正是这样理解的：你说什么，它做什么。</p>
<p>试试看它有多死板。下面少了一个引号：</p>
<py>
print("今天天气很好)
print("我们出去走走")
</py>
<p>整个程序一行都没有执行，因为它在开始之前就发现有一句话没讲完。这种报错叫<b>语法错误</b>，每个程序员每天都会碰到，一点也不丢脸。</p>

<h2>这门课用什么语言</h2>
<p>用 <b>Python</b>。它的写法接近英文，广泛用在数据分析、自动化、人工智能和网站后台，也是许多大学的入门语言。学会一门之后，再学 JavaScript、Java 或其他语言，大部分概念都是通的。</p>
<div class="tw"><table>
<tr><th>语言</th><th>常用在哪里</th></tr>
<tr><td>Python</td><td>数据、自动化、人工智能、网站后台</td></tr>
<tr><td>JavaScript</td><td>网页，几乎唯一的选择</td></tr>
<tr><td>Java、Kotlin</td><td>企业系统、安卓应用</td></tr>
<tr><td>Swift</td><td>苹果设备的应用</td></tr>
<tr><td>C、C++、Rust</td><td>操作系统、游戏引擎、硬件</td></tr>
<tr><td>SQL</td><td>查询数据库，见第 23 章</td></tr>
</table></div>

<h2>从想法到步骤</h2>
<p>假设要算一家小店今天赚了多少。人会说“把账算一算”。电脑需要的是：</p>
<ol>
<li>从 0 开始记总额。</li>
<li>拿出每一张单，把金额加进总额。</li>
<li>减掉今天的开支。</li>
<li>显示结果。</li>
</ol>
<div class="fig" data-fig="flow"></div>
<py>
总额 = 0
for 金额 in [120, 85, 230]:
    总额 = 总额 + 金额
总额 = 总额 - 150
print("今天赚了", 总额)
</py>
<p>看不懂没关系，接下来几章会一行一行解释。按“<b>逐步看</b>”，可以看着电脑一步一步执行，右边的变量怎样变化。这个按钮在整门课里都能用，读不懂一段代码时先按它。</p>

<h2>怎样学才有效</h2>
<ul>
<li><b>动手改</b>。每段代码运行之后，改一个地方，先猜结果再运行。猜错的那一次学到最多。</li>
<li><b>先自己打</b>，别复制。手指会记住标点和缩进。</li>
<li><b>卡住二十分钟再看答案</b>。太早看，学不到；卡一整天，会放弃。</li>
<li><b>找一件自己想做的事</b>。整理发票、批量改文件名、算房贷，有目标才走得远。</li>
</ul>
<ex id="hello"></ex>

<div class="warn"><b>常见误区</b>“数学不好就学不会编程。”日常的程序用到的数学大多是加减乘除和比较大小。更需要的是耐心、条理，以及把大问题拆成小问题的习惯。做图形、科学计算和机器学习时才需要更多数学，那时再补也来得及。</div>

<details class="deep"><summary>想再深一点：电脑怎样读懂这些英文字</summary>
<p>处理器只认得一组很简单的指令，例如“把这两个数相加”“如果是零就跳到那里”，每一条都是一串 0 和 1，叫<b>机器码</b>。</p>
<p>从 Python 到机器码有两种主要的路：</p>
<ul>
<li><b>编译</b>：先把整个程序翻译成机器码，再执行。C 和 Rust 是这样，跑得快。</li>
<li><b>解释</b>：由另一个程序边读边做。Python 先转换成一种中间代码，再由解释器执行，写起来方便，速度慢一些。</li>
</ul>
<p>这个网页里也有一个小型的 Python 解释器，所以不用安装任何东西，代码也不会离开你的设备。它支持本课用到的语法和几个标准模块，正式工作时请安装真正的 Python（第 24 章）。</p>
</details>

<div class="three"><b>记住三件事</b><ol>
<li>程序从上往下执行，电脑不会猜你的意思。</li>
<li>先把步骤想清楚，再写成代码。</li>
<li>报错是正常的，它在告诉你哪里没讲清楚。</li>
</ol></div>
`});

window.CH.push({
id:'values', part:'一 起步', title:'变量与类型：给东西取名字',
lead:'"5" 和 5 看起来一样，电脑却觉得一个是文字，一个是数字。很多新手的第一个困惑就在这里。',
html:String.raw`
<div class="one"><b>一句话</b>变量是贴在值上面的名字。每个值都有类型，类型决定了它能做什么：数字可以相乘，文字可以拼接，混在一起就要先转换。</div>

<h2>变量</h2>
<py>
price = 12.5
quantity = 3
total = price * quantity
print(total)

quantity = 5
print(total)
</py>
<p>等号的意思是“<b>把右边的结果，贴上左边的名字</b>”，不是数学的相等。所以 <code>x = x + 1</code> 完全合理：先算右边，再把结果重新命名为 x。</p>
<p>留意最后一行仍然是 37.5。quantity 后来变了，但 total 在算的那一刻就定下来了，不会自动更新。这和 Excel 的公式不一样。</p>

<h2>怎样取名字</h2>
<ul>
<li>用字母、数字和下划线，不能以数字开头，不能有空格。</li>
<li>大小写不同就是不同的名字：<code>Total</code> 和 <code>total</code> 是两个。</li>
<li>习惯用小写加下划线：<code>unit_price</code>。</li>
<li>名字要说明<b>是什么</b>：<code>days_overdue</code> 胜过 <code>d</code>。</li>
</ul>
<p>Python 允许用中文当名字，自己练习时可以，和别人合作时用英文。</p>

<h2>四种基本类型</h2>
<div class="tw"><table>
<tr><th>类型</th><th>名称</th><th>例子</th></tr>
<tr><td>整数</td><td><code>int</code></td><td>42、-7、0</td></tr>
<tr><td>小数</td><td><code>float</code></td><td>3.14、2.0</td></tr>
<tr><td>文字（字符串）</td><td><code>str</code></td><td>"你好"、"42"</td></tr>
<tr><td>真假（布尔值）</td><td><code>bool</code></td><td>True、False</td></tr>
</table></div>
<p>还有一个特别的值 <code>None</code>，表示“没有”。</p>
<py>
print(type(42), type(3.14), type("42"), type(True))
print(42 + 1)
print("42" + "1")
print("哈" * 3)
</py>
<p>同样是加号，数字是相加，文字是连在一起。</p>

<h2>计算</h2>
<div class="tw"><table>
<tr><th>符号</th><th>意思</th><th>例子</th><th class="r">结果</th></tr>
<tr><td><code>+ - *</code></td><td>加减乘</td><td>7 * 3</td><td class="r">21</td></tr>
<tr><td><code>/</code></td><td>除，结果一定是小数</td><td>6 / 3</td><td class="r">2.0</td></tr>
<tr><td><code>//</code></td><td>整除，去掉余数</td><td>17 // 5</td><td class="r">3</td></tr>
<tr><td><code>%</code></td><td>余数</td><td>17 % 5</td><td class="r">2</td></tr>
<tr><td><code>**</code></td><td>次方</td><td>2 ** 10</td><td class="r">1024</td></tr>
</table></div>
<p>余数很常用：<code>n % 2 == 0</code> 表示偶数；把 135 分钟换成几小时几分钟，就是 135 // 60 和 135 % 60。</p>
<py>
minutes = 135
hours = minutes // 60
rest = minutes % 60
print(hours, "小时", rest, "分钟")
</py>

<h2>类型转换</h2>
<p>从键盘、文件、网页读进来的东西<b>一律是文字</b>，要计算就得先转换：</p>
<py in="25">
age = input("你几岁？")
print(type(age))
age = int(age)
print("明年你", age + 1, "岁")
</py>
<p><code>input()</code> 会等使用者输入。这里没有键盘等待，请在“输入”框里先写好。试试把 25 改成“二十五”，看会怎样报错。</p>
<div class="tw"><table>
<tr><th>写法</th><th>作用</th><th>留意</th></tr>
<tr><td><code>int("42")</code></td><td>文字变整数</td><td>"3.5" 不行，要先用 float</td></tr>
<tr><td><code>int(3.9)</code></td><td>小数变整数</td><td>直接去掉小数，得 3，不是四舍五入</td></tr>
<tr><td><code>float("3.5")</code></td><td>变小数</td><td></td></tr>
<tr><td><code>str(42)</code></td><td>变文字</td><td></td></tr>
<tr><td><code>round(3.14159, 2)</code></td><td>四舍五入到两位</td><td>刚好在中间时取偶数，见第 19 章</td></tr>
</table></div>
<ex id="tip"></ex>
<ex id="secs"></ex>

<div class="warn"><b>常见误区</b>把电话号码、身份证号、邮政编码存成数字。它们不会拿来相加，而且开头的 0 会不见。判断标准很简单：<b>会不会拿来做算术</b>。不会，就用文字。</div>

<details class="deep"><summary>想再深一点：运算的先后，以及一次赋多个值</summary>
<p>次方最先，然后是正负号、乘除、加减，再来是比较，最后是 not、and、or。记不清就加括号，读的人也会感谢你。</p>
<py>
print(2 + 3 * 4, (2 + 3) * 4)
print(-2 ** 2, (-2) ** 2)

x, y = 1, 2
x, y = y, x
print(x, y)

total = 10
total += 5
total *= 2
print(total)
</py>
<p>交换两个变量，在很多语言里需要第三个临时变量，Python 一行就行，因为它先把右边全部算好，再一起贴上名字。<code>total += 5</code> 是 <code>total = total + 5</code> 的简写。</p>
</details>

<div class="three"><b>记住三件事</b><ol>
<li>等号是“把右边的值贴上左边的名字”。</li>
<li>文字和数字是不同类型，相加之前要转换。</li>
<li>读进来的东西都是文字。</li>
</ol></div>
`});

window.CH.push({
id:'strings', part:'一 起步', title:'文字处理：切、换、拼、排',
lead:'日常工作里，处理文字比处理数字还多：整理姓名、拆开地址、统一格式。',
html:String.raw`
<div class="one"><b>一句话</b>字符串是一排有编号的字符，从 0 开始数。它有几十个现成的方法可以用，最常用的是切片、split、join、strip、replace 和 f 字符串。</div>

<h2>编号从 0 开始</h2>
<div class="fig" data-fig="index"></div>
<py>
s = "PYTHON"
print(s[0], s[1], s[-1])
print(s[0:3])
print(s[3:])
print(s[-2:])
print(len(s))
</py>
<p><code>s[0:3]</code> 取编号 0、1、2，<b>不包括</b> 3。这样设计的好处是：长度等于后减前，而且 <code>s[:3]</code> 和 <code>s[3:]</code> 正好接起来，不重复也不漏。</p>

<h2>常用的方法</h2>
<p>方法写在值的后面，用一个点连接：</p>
<py>
name = "  Tan Ah Kow  "
print(name.strip())
print(name.strip().upper())
print(name.strip().split(" "))
print("2026-12-24".split("-"))
print("、".join(["苹果", "香蕉", "橙"]))
print("012-345 6789".replace("-", "").replace(" ", ""))
print("report.pdf".endswith(".pdf"))
print("ali@example.com".find("@"))
print("a" in "banana", "banana".count("a"))
</py>
<p>字符串不能就地修改。<code>name.strip()</code> 不会改变 name，它<b>交还一个新的</b>字符串。想保留结果，要写 <code>name = name.strip()</code>。忘记这一步是很常见的错误。</p>

<h2>f 字符串：把值放进句子</h2>
<p>在引号前加 f，大括号里就可以放变量或算式：</p>
<py>
customer = "明记咖啡"
amount = 1234.5
days = 12
print(f"{customer} 欠款 {amount} 元，逾期 {days} 天")
print(f"金额 {amount:.2f}")
print(f"金额 {amount:,.2f}")
print(f"税后 {amount * 1.08:,.2f}")
print(f"完成率 {0.256:.1%}")
print(f"编号 {7:04d}")
</py>
<p>冒号后面是格式：<code>.2f</code> 是两位小数，<code>,</code> 是千位分隔，<code>%</code> 是百分比，<code>04d</code> 是补零到四位。</p>

<h2>对齐成表格</h2>
<py>
print(f"{'Item':<10}{'Qty':>5}{'Price':>10}")
print(f"{'Tea':<10}{3:>5}{4.5:>10.2f}")
print(f"{'Coffee':<10}{12:>5}{5.8:>10.2f}")
print("-" * 25)
</py>
<p><code>&lt;</code> 靠左，<code>&gt;</code> 靠右，<code>^</code> 居中，后面是宽度。中文字在屏幕上占两格，Python 却算一个，所以中文表格不容易对齐，要另外处理。</p>

<h2>特殊字符</h2>
<p><code>\n</code> 是换行，<code>\t</code> 是制表符，<code>\\</code> 是反斜杠本身。文字里有双引号时，外面用单引号，反过来也行。很长的文字用三个引号，可以直接换行。</p>
<py>
print("第一行\n第二行")
print('他说："好。"')
letter = """您好：
附上本月账单。
谢谢"""
print(letter)
</py>
<ex id="mask"></ex>
<ex id="fname"></ex>

<div class="warn"><b>常见误区</b>处理别人输入的资料时，忘了先清理。" Ali " 和 "Ali"、"ALI" 对电脑来说是三个不同的人。比较之前，先 <code>.strip().lower()</code>。</div>

<details class="deep"><summary>想再深一点：正则表达式</summary>
<p>要找的不是固定的字，而是一种<b>模式</b>，例如“三个数字、一个横线、七个数字”，就用<b>正则表达式</b>。真正的 Python 里用 re 模块：</p>
<sh>
import re
text = "请打 012-3456789 或 03-1234567"
print(re.findall(r"\d{2,3}-\d{7}", text))
# ['012-3456789', '03-1234567']
</sh>
<p>几个最常用的符号：<code>\d</code> 是数字，<code>\w</code> 是字母数字，<code>.</code> 是任意字符，<code>+</code> 是一个以上，<code>*</code> 是零个以上，<code>?</code> 是可有可无，<code>{3}</code> 是三个。</p>
<p>它很强，也很难读。能用 split、replace、startswith 解决的，就别用正则。这个网页的练习环境没有 re 模块，要在自己的电脑上试。</p>
</details>

<div class="three"><b>记住三件事</b><ol>
<li>编号从 0 开始，切片包括头、不包括尾。</li>
<li>字符串方法交还新的字符串，记得接住结果。</li>
<li>f 字符串加格式码，能排出整齐的报表。</li>
</ol></div>
`});

window.CH.push({
id:'branch', part:'一 起步', title:'判断：如果这样，就那样',
lead:'逾期就加罚款，会员就打折，没填姓名就提醒。程序有了判断，才开始像样。',
html:String.raw`
<div class="one"><b>一句话</b>if 后面放一个可以判断真假的条件，成立就执行缩进的那一段。多个条件从上往下试，第一个成立的执行，其余跳过。</div>

<h2>if、elif、else</h2>
<div class="fig" data-fig="branch"></div>
<py>
score = 72

if score >= 80:
    print("优秀")
elif score >= 60:
    print("及格")
else:
    print("要再努力")

print("判断结束")
</py>
<p>两个重点：</p>
<ul>
<li>条件那一行的末尾有<b>冒号</b>。</li>
<li>属于它的语句要<b>往右缩进</b>，习惯用四个空格。Python 靠缩进来分辨哪些语句是一组，这一点和其他语言很不一样。</li>
</ul>
<p>把 score 改成 85、59、60 各试一次。边界上的数字最容易出错，测试时一定要试。</p>

<h2>比较</h2>
<div class="tw"><table>
<tr><th>写法</th><th>意思</th></tr>
<tr><td><code>==</code></td><td>等于（两个等号）</td></tr>
<tr><td><code>!=</code></td><td>不等于</td></tr>
<tr><td><code>&lt; &gt; &lt;= &gt;=</code></td><td>小于、大于、小于等于、大于等于</td></tr>
<tr><td><code>in</code></td><td>包含在里面</td></tr>
<tr><td><code>18 &lt;= age &lt; 65</code></td><td>可以连着写，和数学一样</td></tr>
</table></div>

<h2>and、or、not</h2>
<py>
age = 70
is_member = False
total = 120

if age >= 60 or is_member:
    print("有折扣")

if total >= 100 and not is_member:
    print("建议他办会员卡")

if 9 <= 14 < 18:
    print("营业时间内")
</py>
<p>顺序有讲究。<code>and</code> 碰到第一个假就停，<code>or</code> 碰到第一个真就停。所以可以把“保护”写在前面：</p>
<py>
count = 0
total = 500
if count > 0 and total / count > 50:
    print("平均超过 50")
else:
    print("没有单，或平均不高")
</py>
<p>count 是 0 时，后面的除法根本不会执行，也就不会出错。把两个条件对调，看看会怎样。</p>

<h2>什么算“真”</h2>
<p>条件不一定要是比较。0、空字符串、空列表、None 都算<b>假</b>，其余算真。所以可以写得很自然：</p>
<py>
name = ""
if not name:
    print("请填写姓名")
</py>

<h2>顺序会改变结果</h2>
<py>
amount = 5000
if amount > 100:
    rate = 0.05
elif amount > 1000:
    rate = 0.10
else:
    rate = 0
print("折扣", rate)
</py>
<p>5000 应该打九折，却只得到 5%，因为第一个条件已经成立，后面的不再看。<b>从最严格的开始写</b>，问题就消失了。改一改试试。</p>
<ex id="ship"></ex>
<ex id="leap"></ex>

<div class="warn"><b>常见误区</b>写成 <code>if color == "red" or "blue":</code>。Python 会理解成“color 等于 red，或者 'blue' 这个非空字符串”，而后者永远是真。正确写法是 <code>if color in ("red", "blue"):</code>。</div>

<details class="deep"><summary>想再深一点：少一点嵌套</summary>
<p>条件套条件，很快就看不懂。一个好用的办法是<b>先处理例外，尽早离开</b>：</p>
<py>
def fee(weight, is_vip):
    if weight <= 0:
        return "重量不对"
    if is_vip:
        return 0
    if weight <= 1:
        return 5
    return 5 + (weight - 1) * 2

print(fee(-1, False), fee(3, True), fee(0.5, False), fee(4, False))
</py>
<p>每个 if 处理一种情况就 return，读的人不用在脑子里记住自己在第几层。def 和 return 在第 6 章解释。</p>
<p>简单的二选一可以写成一行：<code>label = "逾期" if days &gt; 0 else "正常"</code>。</p>
</details>

<div class="three"><b>记住三件事</b><ol>
<li>一个等号是赋值，两个等号是比较。</li>
<li>条件从上往下试，最严格的放最前面。</li>
<li>测试时一定要试边界值。</li>
</ol></div>
`});

window.CH.push({
id:'loops', part:'一 起步', title:'循环：重复的事交给电脑',
lead:'给三个客户写提醒，手打就好。给三千个客户，就需要循环。',
html:String.raw`
<div class="one"><b>一句话</b>for 用在“对每一个都做一次”，while 用在“只要条件还成立就一直做”。循环加上一个累计用的变量，就能算总数、找最大、数个数。</div>

<h2>for：每一个都做一次</h2>
<py>
for name in ["阿明", "小芳", "Kumar"]:
    print(f"{name} 您好，账单已寄出。")
print("全部完成")
</py>
<p>每转一圈，name 就换成下一个。缩进的部分重复执行，没有缩进的只执行一次。</p>

<h2>range：重复几次</h2>
<py>
for i in range(5):
    print(i, end=" ")
print()
for i in range(1, 6):
    print(i, end=" ")
print()
for i in range(10, 0, -2):
    print(i, end=" ")
</py>
<p><code>range(5)</code> 是 0 到 4，共五个，同样包括头、不包括尾。第三个数字是每次加多少。<code>end=" "</code> 让 print 不换行，改为空一格。</p>

<h2>累计：循环最重要的用法</h2>
<div class="fig" data-fig="loop"></div>
<py>
sales = [120, 85, 230, 40, 195]
total = 0
count = 0
biggest = sales[0]

for s in sales:
    total += s
    if s >= 100:
        count += 1
    if s > biggest:
        biggest = s

print("总额", total, "过百的有", count, "笔，最大一笔", biggest)
</py>
<p>按“逐步看”，盯着 total 怎样一圈一圈增加。这个“先准备好、每圈更新、最后使用”的三段式，几乎出现在所有程序里。</p>

<h2>while：条件成立就继续</h2>
<p>不知道要转几圈时用 while。例如存款每年增长 4%，几年后翻一倍？</p>
<py>
money = 10000
year = 0
while money < 20000:
    money = money * 1.04
    year += 1
print(year, "年后有", round(money, 2))
</py>
<p>循环里一定要有东西让条件<b>最终变成假</b>，否则永远停不下来，叫<b>死循环</b>。这里执行太久会自动停止；在自己的电脑上，按 Ctrl 加 C 中断。</p>

<h2>break 和 continue</h2>
<py>
for n in [3, 8, -1, 5, 0, 7]:
    if n < 0:
        continue
    if n == 0:
        break
    print("处理", n)
</py>
<p><code>continue</code> 跳过这一圈剩下的部分，直接去下一圈；<code>break</code> 离开整个循环。</p>

<h2>循环里的循环</h2>
<py>
for i in range(1, 4):
    line = ""
    for j in range(1, i + 1):
        line += f"{j}x{i}={i*j}  "
    print(line)
</py>
<p>外圈转一次，内圈转完一整轮。外圈 100 次、内圈 100 次，就是一万次。数据多的时候要留意，第 20 章会谈到。</p>
<ex id="sumodd"></ex>
<ex id="guess"></ex>

<div class="warn"><b>常见误区</b>差一。要做 10 次，写成 range(1, 10) 只有 9 次。判断方法：次数等于后减前。另一个常见错误是把 <code>total = 0</code> 写在循环<b>里面</b>，每圈都归零。</div>

<details class="deep"><summary>想再深一点：循环的 else，与一边走一边删</summary>
<p>Python 的循环可以带 else，意思是“<b>没有被 break 打断</b>才执行”，适合用来搜寻：</p>
<py>
n = 91
for d in range(2, n):
    if n % d == 0:
        print(n, "不是质数，可以被", d, "整除")
        break
else:
    print(n, "是质数")
</py>
<p>另一个陷阱是一边走一边删：</p>
<py>
nums = [1, 2, 2, 3]
for x in nums:
    if x == 2:
        nums.remove(x)
print(nums)
</py>
<p>结果还剩一个 2。删掉第一个 2 之后，后面的往前移一位，循环却走向下一个编号，正好跳过第二个 2。正确的做法是<b>建一个新列表</b>，只放要留下的（第 11 章）。</p>
</details>

<div class="three"><b>记住三件事</b><ol>
<li>知道对象用 for，只知道条件用 while。</li>
<li>累计三段式：准备、更新、使用。</li>
<li>range 的次数等于后减前。</li>
</ol></div>
`});

window.CH.push({
id:'functions', part:'一 起步', title:'函数：把一段步骤取个名字',
lead:'同样的计算写了三遍，改的时候漏改一遍，就出错了。函数让你只写一次。',
html:String.raw`
<div class="one"><b>一句话</b>函数收进一些东西（参数），做一件事，交还一个结果（返回值）。好的函数只做一件事，名字说得清楚它做什么。</div>

<h2>定义和调用</h2>
<div class="fig" data-fig="func"></div>
<py>
def with_tax(price, rate=0.08):
    """算出含税价，四舍五入到两位小数。"""
    return round(price * (1 + rate), 2)

print(with_tax(100))
print(with_tax(59.9))
print(with_tax(100, 0.09))
print(with_tax(price=100, rate=0.06))
</py>
<ul>
<li><code>def</code> 只是<b>定义</b>，不会执行里面的内容，要等到调用（名字加括号）时才执行。</li>
<li><code>rate=0.08</code> 是<b>默认值</b>，不给就用它。</li>
<li>调用时可以写出参数的名字，读起来更清楚。</li>
<li>三个引号的那一行是<b>说明</b>，给读代码的人看。</li>
</ul>

<h2>return 和 print 不一样</h2>
<py>
def add_print(a, b):
    print(a + b)

def add_return(a, b):
    return a + b

x = add_print(2, 3)
y = add_return(2, 3)
print("x 是", x)
print("y 是", y, "，可以继续算：", y * 10)
</py>
<p>print 只是把字显示在屏幕上，别的程序拿不到。return 把结果<b>交出来</b>，可以存起来、继续计算。没有 return 的函数，交出来的是 None。原则：<b>负责计算的函数用 return，负责显示的地方才用 print</b>。</p>
<p>return 之后函数立刻结束，后面的不再执行。</p>

<h2>里面和外面</h2>
<py>
rate = 0.08

def tax(amount):
    result = amount * rate
    return result

print(tax(200))
print(result)
</py>
<p>函数里面建立的变量只活在函数里，叫<b>局部变量</b>，外面看不到，所以最后一行出错。这是好事：每个函数可以放心用 result、i、total 这些名字，不怕互相干扰。</p>
<p>函数里读得到外面的 rate，但最好还是<b>把需要的东西当参数传进来</b>。只看函数本身就知道它依赖什么，也容易测试。</p>

<h2>什么时候该写成函数</h2>
<ul>
<li>同样的步骤出现第三次。</li>
<li>一段代码需要用注释解释“这里在算运费”。把它变成 <code>shipping_fee()</code>，名字就是解释。</li>
<li>想单独测试其中一步。</li>
</ul>
<h2>组合起来</h2>
<py>
def subtotal(items):
    total = 0
    for price, qty in items:
        total += price * qty
    return total

def discount(amount):
    if amount >= 500:
        return 0.1
    if amount >= 200:
        return 0.05
    return 0

def bill(items):
    s = subtotal(items)
    d = s * discount(s)
    return round(s - d, 2)

print(bill([(120, 2), (15, 4)]))
print(bill([(50, 1)]))
</py>
<p>每个函数只有几行，合起来就能做一张账单。要改折扣规则，只需要动 discount，其余不用碰。</p>
<ex id="bmi"></ex>
<ex id="loan"></ex>

<div class="warn"><b>常见误区</b>用列表当默认值，例如 <code>def add(x, items=[]):</code>。那个列表只在定义时建立一次，之后每次调用都共用，内容会越积越多。应该写 <code>items=None</code>，在函数里面再建立新的列表。</div>

<details class="deep"><summary>想再深一点：函数也是一个值</summary>
<p>函数可以像数字一样，存进变量、放进列表、当参数传给别的函数：</p>
<py>
def shout(s):
    return s.upper() + "!"

def polite(s):
    return "请" + s

def say(text, style):
    return style(text)

print(say("ok", shout), say("坐", polite))

names = ["Kumar", "Ali", "Siti Aminah"]
print(sorted(names, key=len))
print(sorted(names, key=lambda n: n[-1]))
</py>
<p><code>key=len</code> 告诉 sorted “按长度来排”。注意写的是 <code>len</code>，没有括号：我们交出函数本身，不是它的结果。<code>lambda</code> 是没有名字的小函数，适合只用一次的场合。</p>
<p>不限个数的参数用星号：<code>def total(*nums)</code>，nums 会是所有参数组成的元组。</p>
</details>

<div class="three"><b>记住三件事</b><ol>
<li>参数是进去的，返回值是出来的。</li>
<li>计算用 return，显示才用 print。</li>
<li>一个函数只做一件事，名字说清楚。</li>
</ol></div>
`});

window.CH.push({
id:'debug', part:'一 起步', title:'读懂错误，怎样排错',
lead:'专业程序员花在找错上的时间，常常比写新代码还多。差别是他们有方法，不是乱改。',
html:String.raw`
<div class="one"><b>一句话</b>报错信息会告诉你哪一行、哪一种、为什么。先读最后一行，再看行号。没有报错但结果不对时，把中间的值印出来，用二分法缩小范围。</div>

<h2>三种错误</h2>
<div class="tw"><table>
<tr><th>种类</th><th>什么时候出现</th><th>难度</th></tr>
<tr><td><b>语法错误</b></td><td>还没开始执行就报错</td><td>最容易</td></tr>
<tr><td><b>执行错误</b></td><td>跑到某一行才停下来</td><td>中等，有行号</td></tr>
<tr><td><b>逻辑错误</b></td><td>没有报错，答案却是错的</td><td>最难</td></tr>
</table></div>

<h2>读报错信息</h2>
<py>
def average(numbers):
    return sum(numbers) / len(numbers)

print(average([80, 90]))
print(average([]))
</py>
<p>真正的 Python 会这样显示：</p>
<sh>
Traceback (most recent call last):
  File "score.py", line 5, in <module>
    print(average([]))
  File "score.py", line 2, in average
    return sum(numbers) / len(numbers)
ZeroDivisionError: division by zero
</sh>
<p><b>从最后一行开始读</b>：错误的种类和原因。然后往上看：出错在第 2 行，是第 5 行调用时发生的。最底下是出事的地点，往上是怎样走到这里的。</p>
<p>真正该改的地方，不一定是报错的那一行。第 2 行的除法没有写错，问题是有人传了空列表进来。</p>

<h2>最常见的几种</h2>
<div class="tw"><table>
<tr><th>名称</th><th>通常的原因</th></tr>
<tr><td><code>SyntaxError</code></td><td>少了冒号、括号或引号。看这一行<b>和上一行</b></td></tr>
<tr><td><code>IndentationError</code></td><td>缩进不对</td></tr>
<tr><td><code>NameError</code></td><td>打错名字，或还没赋值就用</td></tr>
<tr><td><code>TypeError</code></td><td>类型不合，例如文字加数字；或参数个数不对</td></tr>
<tr><td><code>ValueError</code></td><td>类型对、内容不对，例如 int("abc")</td></tr>
<tr><td><code>IndexError</code></td><td>列表没有那么长</td></tr>
<tr><td><code>KeyError</code></td><td>字典没有这个键</td></tr>
<tr><td><code>AttributeError</code></td><td>这种东西没有这个方法，常常是因为它其实是 None</td></tr>
</table></div>

<h2>没有报错，但答案不对</h2>
<p>下面想算平均消费，应该是 60，却得到 30。先别急着看答案，按“逐步看”找找看：</p>
<py>
orders = [50, 70, 60]
total = 0
count = 0
for o in orders:
    total += o
    count += 1
    count += 1
print("平均", total / count)
</py>
<p>逻辑错误的排查步骤：</p>
<ol>
<li><b>先重现</b>。找一个最小、每次都会错的例子。</li>
<li><b>写下预期</b>。应该是多少？自己手算一遍。</li>
<li><b>印出中间值</b>。<code>print(f"{total=} {count=}")</code>，等号会连名字一起印。</li>
<li><b>二分法</b>。在中间印一次，前半段对了，问题就在后半段，再切一半。</li>
<li><b>一次只改一处</b>，改完就跑。同时改三处，好了也不知道是哪一处。</li>
<li>修好之后，想想<b>别的地方</b>有没有同样的错。</li>
</ol>

<h2>小黄鸭</h2>
<p>有个老办法：在桌上放一只橡皮鸭，把代码一行一行解释给它听。讲到某一行时，你常常会突然停住：“等等，这里不对。”说出来会迫使你面对每一个想当然的假设。</p>

<h2>怎样求助</h2>
<p>问人或问 AI 之前，准备好四样东西：你想做什么、实际发生了什么、完整的报错信息、能重现的最短代码。整理的过程中，一半的问题会自己解开。</p>
<ex id="fix1"></ex>
<ex id="fix2"></ex>

<div class="warn"><b>常见误区</b>看到报错就慌，立刻随便改，直到不报错为止。不报错不等于正确，你可能只是把错误藏起来了。先弄懂<b>为什么</b>错，再动手。</div>

<details class="deep"><summary>想再深一点：调试器</summary>
<p>专业的编辑器（如 VS Code、PyCharm）都有<b>调试器</b>。在某一行设一个<b>断点</b>，程序跑到那里会停下来，可以查看所有变量，再一行一行往前走。本站的“逐步看”就是它的简化版。</p>
<p>在没有图形界面的地方，可以在代码里写一行 <code>breakpoint()</code>，程序会停在那里，进入一个可以打命令的界面：<code>n</code> 走一行，<code>s</code> 走进函数里面，<code>p x</code> 印出 x，<code>c</code> 继续执行。</p>
<p>更大的系统靠<b>日志</b>（logging）：把重要的事件连同时间写进文件，出事之后回头查。好的日志写明是哪一笔资料，例如“发票 1024 金额为负”，不是只写“出错了”。</p>
</details>

<div class="three"><b>记住三件事</b><ol>
<li>报错从最后一行读起，再看行号。</li>
<li>逻辑错误靠印中间值和二分法。</li>
<li>一次只改一处，弄懂原因再动手。</li>
</ol></div>
`});
