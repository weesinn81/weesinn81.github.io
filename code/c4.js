window.CH.push({
id:'memory', part:'四 计算机怎样运作', title:'名字与东西：为什么改了这个，那个也变',
lead:'把 A 列表给了 B，改 B 的时候，A 也跟着变了。这不是错误，是 Python 的规则。',
html:String.raw`
<div class="one"><b>一句话</b>变量是贴在东西上的标签，不是装东西的盒子。两个名字可以贴在同一个东西上。能就地修改的东西（列表、字典）要特别留意这一点。</div>

<h2>标签，不是盒子</h2>
<div class="fig" data-fig="refs"></div>
<py>
a = [1, 2, 3]
b = a
b.append(4)
print(a)
print(a is b)

c = a[:]
c.append(5)
print(a, c)
print(a is c, a == a[:])
</py>
<p><code>b = a</code> 没有复制，只是把第二张标签贴在同一个列表上。要一份独立的，用 <code>a[:]</code>、<code>a.copy()</code> 或 <code>list(a)</code>。</p>
<p><code>==</code> 问内容是否相同，<code>is</code> 问是不是<b>同一个东西</b>。日常比较一律用 ==，只有和 None 比时习惯写 <code>x is None</code>。</p>

<h2>会变的和不会变的</h2>
<div class="tw"><table>
<tr><th>不可变</th><th>可变</th></tr>
<tr><td>int、float、str、bool、tuple、None</td><td>list、dict、set、自己写的类</td></tr>
</table></div>
<py>
x = 10
y = x
y += 1
print(x, y)

p = [10]
q = p
q += [1]
print(p, q)
</py>
<p>数字不能就地修改，<code>y += 1</code> 会产生新的 11，再把 y 的标签贴过去，x 不受影响。列表可以就地修改，<code>q += [1]</code> 改的是同一个列表。</p>

<h2>传给函数时</h2>
<py>
def add_tax(prices):
    for i in range(len(prices)):
        prices[i] = round(prices[i] * 1.08, 2)
    return prices

original = [100, 200]
taxed = add_tax(original)
print(taxed)
print(original)
</py>
<p>原来的价格被改掉了。函数收到的是<b>同一个列表的标签</b>。这种看不见的影响叫<b>副作用</b>，是很多难缠错误的来源。改成交还新的列表就安全：</p>
<py>
def add_tax(prices):
    return [round(p * 1.08, 2) for p in prices]

original = [100, 200]
print(add_tax(original), original)
</py>
<p>原则：函数要么<b>修改</b>传进来的东西而不交还，要么<b>交还</b>新的而不修改，不要两样都做。</p>

<h2>两个著名的陷阱</h2>
<py>
grid = [[0] * 3] * 2
grid[0][0] = 9
print(grid)

grid = [[0] * 3 for _ in range(2)]
grid[0][0] = 9
print(grid)
</py>
<p>第一种写法，两行其实是<b>同一个</b>列表贴了两次。第二种才是真正建了两行。</p>
<py>
def add(x, items=[]):
    items.append(x)
    return items

print(add(1))
print(add(2))
</py>
<p>默认值只在定义那一刻建立一次，之后每次调用都共用。</p>

<h2>浅复制与深复制</h2>
<py>
import copy

team = [["Ali", 3], ["Mei", 5]]
shallow = team[:]
deep = copy.deepcopy(team)
team[0][1] = 99
print("浅复制", shallow)
print("深复制", deep)
</py>
<p>浅复制只复制最外层，里面的小列表还是同一批。需要完全独立时才用 deepcopy，它比较慢。</p>
<ex id="noside"></ex>
<ex id="matrix"></ex>

<div class="warn"><b>常见误区</b>“Python 传递的是数值”或“传递的是变量本身”，两种说法都不准确。传递的是<b>标签</b>：函数里面重新贴标签（<code>x = 新的</code>）不影响外面，就地修改（<code>x.append</code>）则影响。</div>

<details class="deep"><summary>想再深一点：没有人要的东西去了哪里</summary>
<p>每个东西身上有一个计数：现在有几张标签贴着我。减到零，就立刻回收，释放内存。所以 Python 不需要自己写“归还内存”。</p>
<p>有一种情况计数不会归零：甲指着乙，乙又指着甲，外面已经没有人用它们。Python 另外有一个<b>垃圾回收器</b>，定期找出这样的孤岛。</p>
<p>C 语言没有这些帮手，程序员要自己借、自己还。忘了还叫<b>内存泄漏</b>；还了又去用，可能读到别人的资料，是历史上最严重的一类安全漏洞的来源。Rust 用另一种方法：编译时就检查谁拥有、什么时候可以释放，既不用回收器，也不会出错。</p>
</details>

<div class="three"><b>记住三件事</b><ol>
<li>变量是标签，等号是贴标签，不是复制。</li>
<li>列表和字典会就地改变，传进函数时要当心。</li>
<li>要独立的一份，就明确地复制。</li>
</ol></div>
`});

window.CH.push({
id:'numbers', part:'四 计算机怎样运作', title:'0 和 1：数字、小数与文字的真相',
lead:'0.1 加 0.2 不等于 0.3。这不是 Python 的毛病，几乎所有语言都一样。',
html:String.raw`
<div class="one"><b>一句话</b>电脑里一切都是 0 和 1。整数可以精确表示，多数小数只能近似，所以金额要用整数的“分”或专门的小数类型。文字是编号，编号对不上就变成乱码。</div>

<h2>二进制</h2>
<p>十进制的 205 是 2 个一百、0 个十、5 个一。二进制每一位代表 1、2、4、8、16……</p>
<div class="fig" data-fig="binary"></div>
<py>
print(bin(13))
print(0b1101)
print(int("1101", 2))
print(hex(255), 0xff)
for n in range(8):
    print(n, format(n, "03b"))
</py>
<p>一个 0 或 1 叫一个<b>位</b>（bit），八个位叫一个<b>字节</b>（byte），可以表示 0 到 255。网页颜色 <code>#FF8800</code> 就是三个字节，用十六进制写红、绿、蓝各多少。</p>

<h2>小数为什么不准</h2>
<py>
print(0.1 + 0.2)
print(0.1 + 0.2 == 0.3)
print(1.1 * 3)
print(f"{0.1:.20f}")
</py>
<p>十进制写不完 1/3，只能写 0.3333…。二进制也有写不完的数，0.1 就是其中之一，电脑只能存一个非常接近的值。误差很小，但会累积，也会让“相等”的判断失败。</p>
<p>三种对策：</p>
<py>
import math

print(math.isclose(0.1 + 0.2, 0.3))
print(abs(0.1 + 0.2 - 0.3) < 1e-9)

price_cents = 1999
qty = 3
total = price_cents * qty
print(f"{total / 100:.2f}")
</py>
<ul>
<li>比较小数时，看<b>差距够不够小</b>。</li>
<li>金额用<b>分</b>来存，全程用整数，显示时才除以 100。</li>
<li>需要复杂的金额计算，用标准库的 <code>decimal.Decimal("0.1")</code>，注意要用文字建立。</li>
</ul>

<h2>四舍五入的意外</h2>
<py>
print(round(2.5), round(3.5), round(4.5))
print(round(2.675, 2))
</py>
<p>刚好在中间时，Python 取<b>偶数</b>，叫银行家舍入，好处是大量数据相加时不会一直偏高。2.675 变成 2.67，则是因为它实际存的是 2.67499999…。报税和开发票时，要先确认规定的舍入方法，再用 decimal 照做。</p>

<h2>除不尽的钱怎么分</h2>
<py>
total = 10000
people = 3
share = total // people
left = total % people
shares = [share + 1 if i < left else share for i in range(people)]
print(shares, sum(shares))
</py>
<p>100 元分三份，每份 33.33，加起来少 1 分。正确做法是先整除，再把剩下的几分钱分给前面几份，总和一定对得上。</p>

<h2>文字是编号</h2>
<py>
print(ord("A"), ord("a"), ord("中"))
print(chr(20013), chr(128512))
print(len("中文"), "中".encode())
print("Z" < "a", "apple" < "Banana")
</py>
<p>每个字都有一个全球统一的编号，叫 <b>Unicode</b>。把编号存成字节的方法叫<b>编码</b>，最通用的是 <b>UTF-8</b>：英文一个字节，常用中文三个字节。</p>
<p><b>乱码</b>就是用甲方法存，用乙方法读。台湾旧系统用 Big5，中国旧系统用 GBK，看到乱码就试试这两种。大写字母的编号都小过小写，所以直接排序时 Banana 会排在 apple 前面，要用 <code>key=str.lower</code>。</p>
<ex id="split"></ex>
<ex id="tobin"></ex>

<div class="warn"><b>常见误区</b>用小数记账。一笔误差看不出来，一百万笔加起来，账就平不了，而且找不到是哪一笔。凡是和钱有关，用整数的分，或用 decimal。</div>

<details class="deep"><summary>想再深一点：小数在里面怎样存</summary>
<p>一个小数用 64 位：1 位正负号，11 位指数，52 位有效数字，相当于二进制的科学记号。大约有 15 到 17 位十进制的精确度。</p>
<py>
print(2 ** 53 + 1)
print(float(2 ** 53) == float(2 ** 53 + 1))
print(1e16 + 1 - 1e16)
print(sum([0.1] * 10) == 1.0, 0.1 * 3 == 0.3)
print(float("inf") > 10 ** 300, float("nan") == float("nan"))
</py>
<p>超过 2<sup>53</sup> 的整数，小数类型就分不出相邻的两个。JavaScript 的一般数字全是这种类型，所以很长的编号传到网页上，最后几位可能变掉，应该当文字传。</p>
<p>Python 的整数没有大小限制，要多大有多大，代价是比固定大小的慢。</p>
<p>1996 年，欧洲的阿丽亚娜 5 型火箭首飞不到一分钟就偏离并自毁，起因是把一个 64 位小数塞进 16 位整数，数字太大装不下，而那段代码是从旧火箭直接搬过来的。</p>
</details>

<div class="three"><b>记住三件事</b><ol>
<li>小数是近似值，不要用 == 比较。</li>
<li>金额用整数的分或 decimal。</li>
<li>文字统一用 UTF-8，乱码就是读写的编码不同。</li>
</ol></div>
`});

window.CH.push({
id:'complexity', part:'四 计算机怎样运作', title:'快与慢：数据变大十倍，时间变大几倍',
lead:'一百笔资料时一眨眼就好，十万笔时跑了一个晚上。代码一个字都没改。',
html:String.raw`
<div class="one"><b>一句话</b>判断程序快慢，看的不是现在要几秒，而是数据变多时工作量怎样增长。循环套循环是最常见的元凶，换一个合适的容器常常就能解决。</div>

<h2>数步数</h2>
<p>在一份名单里找重复，两种写法。右边的数字是比较了多少次：</p>
<py>
def slow(names):
    steps = 0
    for i in range(len(names)):
        for j in range(i + 1, len(names)):
            steps += 1
            if names[i] == names[j]:
                return True, steps
    return False, steps

def fast(names):
    steps = 0
    seen = set()
    for n in names:
        steps += 1
        if n in seen:
            return True, steps
        seen.add(n)
    return False, steps

for size in (10, 100, 1000):
    data = list(range(size))
    print(size, "慢的", slow(data)[1], "快的", fast(data)[1])
</py>
<p>人数变 10 倍，慢的变约 100 倍，快的变 10 倍。一百万人时，慢的要比较五千亿次，快的一百万次。</p>

<h2>大 O 记号</h2>
<div class="fig" data-fig="bigo"></div>
<p>用 n 代表数据量，只留下增长最快的那一项，忽略系数：</p>
<div class="tw"><table>
<tr><th>记号</th><th>叫做</th><th>例子</th><th class="r">n 变 10 倍</th></tr>
<tr><td>O(1)</td><td>常数</td><td>用编号取列表、查字典</td><td class="r">不变</td></tr>
<tr><td>O(log n)</td><td>对数</td><td>在排好的资料里对半找</td><td class="r">多几步</td></tr>
<tr><td>O(n)</td><td>线性</td><td>从头到尾看一遍</td><td class="r">10 倍</td></tr>
<tr><td>O(n log n)</td><td></td><td>排序</td><td class="r">约 12 倍</td></tr>
<tr><td>O(n²)</td><td>平方</td><td>两层循环，两两比较</td><td class="r">100 倍</td></tr>
<tr><td>O(2ⁿ)</td><td>指数</td><td>试遍所有组合</td><td class="r">无法完成</td></tr>
</table></div>

<h2>怎样看出来</h2>
<ul>
<li>一层循环走遍数据：O(n)。</li>
<li>循环里面再走一遍：O(n²)。</li>
<li>先后两个循环：O(n) + O(n)，仍然是 O(n)。</li>
<li>每次砍掉一半：O(log n)。</li>
<li><b>小心藏起来的循环</b>：<code>x in 列表</code>、<code>列表.index()</code>、<code>列表.insert(0, x)</code>、<code>sum()</code> 都要走遍列表。</li>
</ul>
<py>
big = list(range(5000))
wanted = list(range(0, 5000, 5))

hits = 0
lookup = set(big)
for w in wanted:
    if w in lookup:
        hits += 1
print(hits)
</py>
<p>把 <code>lookup = set(big)</code> 改成 <code>lookup = big</code> 再运行，感受一下差别。</p>

<h2>用空间换时间</h2>
<p>集合和字典多用了一些内存，换来快速查找。把算过的结果记下来，也是同一个想法：</p>
<py>
calls = 0
def fib(n):
    global calls
    calls += 1
    if n < 2:
        return n
    return fib(n - 1) + fib(n - 2)

print(fib(18), "调用了", calls, "次")

memo = {}
calls2 = 0
def fib2(n):
    global calls2
    calls2 += 1
    if n < 2:
        return n
    if n not in memo:
        memo[n] = fib2(n - 1) + fib2(n - 2)
    return memo[n]

print(fib2(18), "调用了", calls2, "次")
print(fib2(80))
</py>

<h2>别太早优化</h2>
<p>高德纳有一句常被引用的话，大意是过早的优化是万恶之源。先写清楚的版本，真的慢了，再<b>量一量</b>慢在哪里。人对瓶颈的直觉经常是错的。几百笔资料时，O(n²) 完全没问题。</p>
<p>实际的系统里，最慢的通常不是计算，而是<b>等</b>：等网络、等数据库、等硬盘。把一千次查询合成一次，效果远大过改进算法。</p>
<ex id="twosum"></ex>
<ex id="dupes"></ex>

<div class="warn"><b>常见误区</b>“换一台更快的电脑就好。”快 10 倍的电脑，对 O(n²) 的程序，只能让你多处理约 3 倍的数据；对 O(2ⁿ) 的程序，只能多处理 3 到 4 个。</div>

<details class="deep"><summary>想再深一点：有些问题没有已知的快方法</summary>
<p>推销员要走遍二十个城市，怎样走最短？试遍所有路线，大约有 6 × 10¹⁶ 种（来回方向算同一条）。目前没有人知道既快又保证最好的方法。</p>
<p>有一大类问题都是这样：<b>验证</b>一个答案很快，<b>找到</b>答案却似乎很慢。是不是真的没有快方法，叫 <b>P 对 NP 问题</b>，是数学界悬赏一百万美元的难题，至今没有人解开。多数专家相信没有。</p>
<p>实务上的对策是放弃完美：用一条简单的规则，例如总是去最近的下一站，几毫秒就得到不错的路线，再不断调换两段看看有没有更短。送货公司和工厂排程每天都这样做。</p>
</details>

<div class="three"><b>记住三件事</b><ol>
<li>看数据变 10 倍时，工作量变几倍。</li>
<li>循环里找东西，改用集合或字典。</li>
<li>先写清楚，慢了再量，再改。</li>
</ol></div>
`});

window.CH.push({
id:'algorithms', part:'四 计算机怎样运作', title:'算法：查找、排序与递归',
lead:'在一本一千页的字典里找一个字，你不会从第一页翻起。这就是算法。',
html:String.raw`
<div class="one"><b>一句话</b>算法是解决一类问题的清楚步骤。二分查找每次砍掉一半，归并排序先拆再合，贪心每步选眼前最好的。日常工作用现成的就行，但懂得思路才看得出哪里能用。</div>

<h2>二分查找</h2>
<div class="fig" data-fig="bsearch"></div>
<p>前提是资料已经<b>排好序</b>。先看中间，太大就往左半边找，太小就往右半边找：</p>
<py>
def binary_search(a, target):
    low, high = 0, len(a) - 1
    steps = 0
    while low <= high:
        steps += 1
        mid = (low + high) // 2
        if a[mid] == target:
            return mid, steps
        if a[mid] < target:
            low = mid + 1
        else:
            high = mid - 1
    return -1, steps

data = list(range(0, 2000, 2))
print(binary_search(data, 1234))
print(binary_search(data, 7))
</py>
<p>一千个最多 10 步，一百万个最多 20 步，十亿个最多 30 步。</p>
<p>同样的想法可以用在别处：软件从某个版本开始出错，中间有一千个版本，测十次就能找到是哪一个。</p>

<h2>递归</h2>
<p>把大问题变成<b>同样形状、但小一点</b>的问题，直到小得可以直接回答。</p>
<div class="fig" data-fig="recur"></div>
<py>
def factorial(n):
    if n <= 1:
        return 1
    return n * factorial(n - 1)

def flatten(x):
    if not isinstance(x, list):
        return [x]
    result = []
    for item in x:
        result += flatten(item)
    return result

print(factorial(5))
print(flatten([1, [2, [3, 4]], [[5]]]))
</py>
<p>按“逐步看”看 factorial，会看到一层一层进去，再一层一层回来。忘了写停止的条件，就会一直往下，直到报 RecursionError。</p>

<h2>归并排序：分而治之</h2>
<py>
def merge_sort(a):
    if len(a) <= 1:
        return a
    mid = len(a) // 2
    left, right = merge_sort(a[:mid]), merge_sort(a[mid:])
    out = []
    i = j = 0
    while i < len(left) and j < len(right):
        if left[i] <= right[j]:
            out.append(left[i])
            i += 1
        else:
            out.append(right[j])
            j += 1
    return out + left[i:] + right[j:]

print(merge_sort([5, 2, 9, 1, 5, 6]))
</py>
<p>切成两半，各自排好，再像合并两叠排好的牌一样合起来。要切 log n 层，每层合并 n 次，所以是 O(n log n)。实际工作请直接用 <code>sorted</code>，它用的是更精细的 Timsort，由 C 写成，也利用了资料中原本就排好的片段。</p>

<h2>贪心：每步选眼前最好的</h2>
<py>
def change(amount, coins):
    used = []
    for c in sorted(coins, reverse=True):
        while amount >= c:
            amount -= c
            used.append(c)
    return used

print(change(68, [50, 20, 10, 5, 1]))
print(change(6, [4, 3, 1]))
</py>
<p>第一个是对的。第二个给出 4+1+1，其实 3+3 只要两枚。贪心很快，但<b>不保证最好</b>，要看问题的结构。</p>

<h2>动态规划：小答案拼成大答案</h2>
<py>
def fewest(amount, coins):
    best = [0] + [None] * amount
    for a in range(1, amount + 1):
        options = [best[a - c] for c in coins if c <= a and best[a - c] is not None]
        if options:
            best[a] = min(options) + 1
    return best[amount]

print(fewest(6, [4, 3, 1]), fewest(68, [50, 20, 10, 5, 1]), fewest(3, [2]))
</py>
<p>凑 6 元最少几枚？看凑 5、3、2 元最少几枚，取最小的再加一。从 1 元开始一路算上来，每个答案只算一次。</p>
<ex id="firstbig"></ex>
<ex id="powset"></ex>

<div class="warn"><b>常见误区</b>“写程序就是背算法。”大多数工作一辈子不会自己写排序。需要的是<b>认得出问题的形状</b>：这是查找、这是分组、这是找最短路径，然后知道该用哪个现成的工具。</div>

<details class="deep"><summary>想再深一点：图与最短路径</summary>
<p>地铁站、朋友关系、网页链接，都是“点和线”，叫<b>图</b>。用字典就能表示。从起点开始，先走一步能到的，再走两步能到的，一圈一圈扩大，第一次碰到终点就是最少站数，叫<b>广度优先搜索</b>：</p>
<py>
lines = {
    "A": ["B", "C"], "B": ["A", "D"], "C": ["A", "D", "E"],
    "D": ["B", "C", "F"], "E": ["C", "F"], "F": ["D", "E"],
}

def shortest(graph, start, goal):
    queue = [[start]]
    seen = {start}
    while queue:
        path = queue.pop(0)
        if path[-1] == goal:
            return path
        for nxt in graph[path[-1]]:
            if nxt not in seen:
                seen.add(nxt)
                queue.append(path + [nxt])
    return None

print(shortest(lines, "A", "F"))
</py>
<p>如果每段路长度不同，就要用戴克斯特拉算法，导航软件的基础就是它的改良版。</p>
</details>

<div class="three"><b>记住三件事</b><ol>
<li>资料排好序，就能每次砍掉一半。</li>
<li>递归要有停止条件，而且每次变小。</li>
<li>贪心快但不一定最好，动态规划把小答案拼起来。</li>
</ol></div>
`});
