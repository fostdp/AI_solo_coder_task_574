# 🎮 正则表达式对战游戏

一个交互式的正则表达式学习和对战平台，让你在游戏中提升正则表达式技能！

## ✨ 特性

- **🎯 练习模式**: 无压力学习和测试正则表达式
- **⚔️ 对战模式**: 与AI对手一决高下，比拼得分
- **📚 学习模式**: 从基础到进阶，系统学习正则语法
- **🔒 安全沙箱**: VM2隔离执行，防止ReDoS攻击
- **💾 Redis缓存**: 智能策略缓存，提升响应速度
- **📊 排行榜**: 实时记录玩家成绩和历史数据

## 🚀 快速开始

### 使用Docker（推荐）

```bash
# 克隆项目
git clone <repository-url>
cd regex-battle

# 启动所有服务
docker-compose up -d

# 访问应用
# 前端: http://localhost:3008
# 后端API: http://localhost:3008/api
```

### 本地开发

```bash
# 安装依赖
npm install

# 启动开发服务器（前端 + 后端）
npm run dev

# 单独启动后端
npm run server:dev

# 运行测试
npm test
```

## 📖 正则表达式完整教程

### 一、基础概念

#### 什么是正则表达式？

正则表达式（Regular Expression，简称Regex）是一种强大的文本匹配工具，用于在字符串中查找、替换或提取符合特定模式的文本。

**示例**:
```javascript
// 匹配邮箱地址
const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/
emailRegex.test('user@example.com') // true
```

### 二、基础语法

#### 1. 字符匹配

| 元字符 | 说明 | 示例 | 匹配结果 |
|--------|------|------|---------|
| `.` | 匹配任意单个字符（除换行符） | `a.c` | abc, adc, a1c |
| `\d` | 匹配数字 [0-9] | `\d{3}` | 123, 456, 789 |
| `\w` | 匹配单词字符 [a-zA-Z0-9_] | `\w+` | hello, world_123 |
| `\s` | 匹配空白字符 | `a\sb` | a b, a\tb |
| `\D` | 匹配非数字 | `\D+` | abc, hello |
| `\W` | 匹配非单词字符 | `\W` | @, #, $ |

#### 2. 字符类

使用方括号 `[]` 定义字符集合：

```javascript
// 匹配元音字母
/[aeiou]/gi.test('Hello') // true

// 匹配范围
/[a-z]/.test('hello') // true  小写字母
/[A-Z]/.test('HELLO') // true  大写字母
/[0-9]/.test('123')   // true  数字
/[a-zA-Z0-9]/.test('a1B') // true  字母数字

// 否定字符类
/[^0-9]/.test('abc') // true  非数字
```

#### 3. 量词

控制匹配次数：

| 量词 | 说明 | 示例 | 匹配 |
|------|------|------|------|
| `*` | 0次或多次 | `a*b` | b, ab, aab |
| `+` | 1次或多次 | `a+b` | ab, aab, aaab |
| `?` | 0次或1次 | `colou?r` | color, colour |
| `{n}` | 恰好n次 | `\d{4}` | 1234, 5678 |
| `{n,}` | 至少n次 | `\d{2,}` | 12, 123, 1234 |
| `{n,m}` | n到m次 | `\d{2,4}` | 12, 123, 1234 |

### 三、进阶技巧

#### 1. 锚点

锚点不匹配字符，只匹配位置：

```javascript
// ^ 匹配字符串开头
/^Hello/.test('Hello World')  // true
/^Hello/.test('Say Hello')    // false

// $ 匹配字符串结尾
/World$/.test('Hello World')  // true
/World$/.test('World!')       // false

// \b 匹配单词边界
/\bcat\b/.test('cat dog')     // true
/\bcat\b/.test('category')    // false
```

#### 2. 分组和捕获

使用圆括号 `()` 进行分组：

```javascript
// 分组捕获
const regex = /(\d{4})-(\d{2})-(\d{2})/
const match = '2024-01-15'.match(regex)
// match[0] = '2024-01-15'
// match[1] = '2024' (年份)
// match[2] = '01' (月份)
// match[3] = '15' (日期)

// 非捕获分组 (?:...)
/(?:Mr|Ms)\.(\w+)/.test('Mr.Smith') // true

// 反向引用
/(\w+) \1/.test('hello hello')      // true  匹配重复单词
```

#### 3. 环视断言

零宽度断言，只检查位置不消费字符：

```javascript
// 正向先行断言 (?=...)
/Windows(?=95|98|NT|2000)/.test('Windows2000') // true

// 负向先行断言 (?!...)
/Windows(?!95|98)/.test('Windows10') // true

// 正向后行断言 (?<=...)
/(?<=\$)\d+/.test('Price: $123')     // 匹配 123

// 负向后行断言 (?<!...)
/(?<!\$)\d+/.test('Price: 123')      // 匹配 123
```

#### 4. 替换和标志

```javascript
// g: 全局匹配
'hello hello'.replace(/hello/g, 'hi')  // 'hi hi'

// i: 不区分大小写
/hello/i.test('HELLO')                 // true

// m: 多行模式
/^world/m.test('hello\nworld')         // true

// s: 点号匹配所有字符（包括换行）
/hello.world/s.test('hello\nworld')    // true
```

### 四、实战案例

#### 1. 邮箱验证

```javascript
const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/

// 测试
emailRegex.test('user.name@example.com')  // true
emailRegex.test('invalid-email')          // false
```

#### 2. URL 解析

```javascript
const urlRegex = /^(https?:\/\/)?([\da-z.-]+)\.([a-z.]{2,6})([\/\w .-]*)*\/?$/

// 提取域名
const match = 'https://www.example.com/path'.match(urlRegex)
// match[2] = 'www.example'
// match[3] = 'com'
```

#### 3. 手机号验证

```javascript
// 中国手机号
const phoneRegex = /^1[3-9]\d{9}$/
phoneRegex.test('13812345678')  // true
phoneRegex.test('1234567890')   // false
```

#### 4. 密码强度检测

```javascript
// 至少8位，包含大小写字母和数字
const strongPassword = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/
strongPassword.test('Abc12345')  // true
```

### 五、常见陷阱

#### 1. 贪婪匹配 vs 非贪婪匹配

```javascript
// 贪婪匹配（默认）- 尽可能多匹配
'<b>text</b>'.match(/<.*>/)    // ['<b>text</b>']

// 非贪婪匹配 - 尽可能少匹配
'<b>text</b>'.match(/<.*?>/)   // ['<b>']
```

#### 2. 转义特殊字符

```javascript
// 匹配点号需要转义
/1.2/.test('1x2')      // true  .匹配任意字符！
/1\.2/.test('1.2')     // true
/1\.2/.test('1x2')     // false

// 需要转义的字符: . * + ? ^ $ { } [ ] ( ) | \ /
```

#### 3. 性能注意事项

```javascript
// ❌ 危险：可能导致ReDoS攻击
const dangerous = /^(a+)+$/

// ✅ 安全：优化后的正则
const safe = /^a+$/
```

### 六、调试技巧

1. **使用在线工具**: [Regex101](https://regex101.com/), [RegExr](https://regexr.com/)
2. **分步构建**: 从简单模式开始，逐步添加复杂度
3. **测试边界**: 测试空字符串、特殊字符、超长输入
4. **性能测试**: 使用大量数据测试匹配速度

## 🎯 游戏玩法

### 得分规则
- ✅ 正确匹配目标字符串: **+100分**
- ❌ 误匹配干扰字符串: **-50分**

### 提示
- 观察目标字符串的共同特征
- 避免过于宽泛的匹配模式
- 先匹配简单的，再逐步优化

## 🔧 API 文档

### 游戏相关
```
POST /api/game/start          - 开始新游戏
POST /api/game/submit         - 提交正则表达式
POST /api/game/validate       - 验证正则表达式
GET  /api/game/history        - 获取游戏历史
GET  /api/game/leaderboard    - 获取排行榜
```

### 缓存管理
```
POST /api/game/cache/clear    - 清除缓存
GET  /api/game/cache/stats    - 获取缓存统计
```

## 🏗️ 技术栈

| 层级 | 技术 |
|------|------|
| 前端 | React 18, TypeScript, Monaco Editor |
| 后端 | Node.js, Express |
| 数据库 | MongoDB, Redis |
| 安全 | VM2, safe-regex |
| 部署 | Docker, Docker Compose |
| CI/CD | GitHub Actions |

## 🔒 安全特性

- ✅ VM2 沙箱隔离执行正则匹配
- ✅ safe-regex 检测危险模式
- ✅ 500ms 超时防止ReDoS
- ✅ 正则表达式长度限制
- ✅ 零宽断言数量限制
- ✅ 反向引用数量限制

## 🧪 运行测试

```bash
# 运行所有测试
npm test

# 监听模式
npm test -- --watch

# 测试覆盖率
npm test -- --coverage
```

## 📝 开发指南

### 添加新的字符串类别
在 `api/utils/aiGenerator.ts` 中的 `generateTargetStrings` 函数添加新的生成器。

### 调整AI难度
修改 `generateAiPattern` 函数中的 `aiAccuracy` 计算逻辑。

### 自定义分数规则
调整 `calculateScore` 函数中的得分计算公式。

## 🤝 贡献

欢迎提交 Issue 和 Pull Request！

## 📄 许可证

MIT License

---

**祝学习愉快，正则大师之路从这里开始！ 🎉**
