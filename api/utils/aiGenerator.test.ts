import { describe, it, expect } from 'vitest'
import { calculateScore, generateTargetStrings, validatePattern } from './aiGenerator'

describe('正则表达式对战测试', () => {
  describe('1. 正则匹配测试', () => {
    it('玩家提交正则 \\d{3} 应匹配包含连续3位数字的字符串', async () => {
      const targetStrings = [
        'abc123def',
        '456xyz',
        'hello789world',
        'test000test'
      ]
      const distractorStrings = [
        'abc12def',
        '45xyz',
        'hello9world',
        'testtest'
      ]
      
      const pattern = '\\d{3}'
      const result = await calculateScore(pattern, targetStrings, distractorStrings)
      
      expect(result.isValid).toBe(true)
      expect(result.matchedTargets.length).toBeGreaterThanOrEqual(1)
      expect(result.matchedTargets).toContain('abc123def')
      expect(result.matchedTargets).toContain('456xyz')
      expect(result.matchedTargets).toContain('hello789world')
      expect(result.matchedTargets).toContain('test000test')
      expect(result.score).toBeGreaterThan(0)
    })

    it('AI生成的数字分类字符串应包含连续数字', async () => {
      const numberStrings = generateTargetStrings('number', 5)
      
      const hasNumbers = numberStrings.some(str => /\d{3,}/.test(str))
      expect(hasNumbers).toBe(true)
    })
  })

  describe('2. 超时保护测试', () => {
    it('超复杂嵌套正则表达式应在1秒内返回结果而非崩溃', async () => {
      const startTime = Date.now()
      
      const evilPattern = '(a+)+'
      const targetStrings = ['aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaab']
      const distractorStrings = ['aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa']
      
      const result = await calculateScore(evilPattern, targetStrings, distractorStrings)
      const elapsed = Date.now() - startTime
      
      expect(elapsed).toBeLessThan(1000)
      
      if (result.isValid) {
        expect(typeof result.score).toBe('number')
      } else {
        expect(result.error).toBeDefined()
      }
    })

    it('极端复杂的嵌套正则应被安全检测拦截', async () => {
      const superEvilPattern = '((a+)+)+'
      const result = await validatePattern(superEvilPattern)
      
      expect(result.isValid).toBe(false)
      expect(result.error).toBeDefined()
    })

    it('多层嵌套重复正则应在超时前完成', async () => {
      const startTime = Date.now()
      
      const nestedPattern = '((((((a+)*)+)*)+)*)+'
      const result = await validatePattern(nestedPattern)
      const elapsed = Date.now() - startTime
      
      expect(elapsed).toBeLessThan(1000)
    })
  })

  describe('3. 学习模式语法错误测试', () => {
    it('输入不完整的字符类 [a-z 应返回错误提示', async () => {
      const invalidPattern = '[a-z'
      const result = await validatePattern(invalidPattern)
      
      expect(result.isValid).toBe(false)
      expect(result.error).toBeDefined()
      expect(result.error).toContain('语法错误')
    })

    it('未闭合的括号应返回错误', async () => {
      const unclosedGroup = '(abc'
      const result = await validatePattern(unclosedGroup)
      
      expect(result.isValid).toBe(false)
      expect(result.error).toBeDefined()
    })

    it('无效的量词应返回错误', async () => {
      const invalidQuantifier = 'a{5,3}'
      const result = await validatePattern(invalidQuantifier)
      
      expect(result.isValid).toBe(false)
      expect(result.error).toBeDefined()
    })

    it('合法的正则表达式应验证通过', async () => {
      const validPattern = '[a-z]+\\d*'
      const result = await validatePattern(validPattern)
      
      expect(result.isValid).toBe(true)
      expect(result.error).toBeUndefined()
    })
  })

  describe('4. VM2 沙箱安全测试', () => {
    it('VM2沙箱中应正确执行简单正则匹配', async () => {
      const pattern = 'hello'
      const targets = ['hello world', 'say hello', 'goodbye']
      
      const result = await calculateScore(pattern, targets, [])
      
      expect(result.isValid).toBe(true)
      expect(result.matchedTargets).toContain('hello world')
      expect(result.matchedTargets).toContain('say hello')
      expect(result.matchedTargets).not.toContain('goodbye')
    })

    it('VM2沙箱中应正确执行带有特殊字符的正则', async () => {
      const pattern = '^test\\.\\d+$'
      const targets = ['test.123', 'test.456', 'test.abc', 'test123']
      
      const result = await calculateScore(pattern, targets, [])
      
      expect(result.isValid).toBe(true)
      expect(result.matchedTargets).toContain('test.123')
      expect(result.matchedTargets).toContain('test.456')
      expect(result.matchedTargets).not.toContain('test.abc')
      expect(result.matchedTargets).not.toContain('test123')
    })

    it('VM2沙箱中应正确执行不区分大小写匹配（使用标志）', async () => {
      const pattern = '[Hh][Ee][Ll]{2}[Oo]'
      const targets = ['Hello', 'HELLO', 'hello', 'world']
      
      const result = await calculateScore(pattern, targets, [])
      
      expect(result.isValid).toBe(true)
      expect(result.matchedTargets.length).toBeGreaterThanOrEqual(1)
    })
  })

  describe('5. RegExp 原型扩展兼容性测试', () => {
    it('VM2沙箱不应影响正常的正则方法调用', async () => {
      const pattern = 'test'
      const targets = ['test1', 'test2', 'notest']
      
      const result = await calculateScore(pattern, targets, [])
      
      expect(result.isValid).toBe(true)
      expect(result.matchedTargets).toContain('test1')
      expect(result.matchedTargets).toContain('test2')
    })

    it('VM2沙箱中exec方法应正常工作', async () => {
      const pattern = '\\d+'
      const targets = ['abc123def', '456xyz', 'no numbers here']
      
      const result = await calculateScore(pattern, targets, [])
      
      expect(result.isValid).toBe(true)
      expect(result.matchedTargets).toContain('abc123def')
      expect(result.matchedTargets).toContain('456xyz')
    })

    it('VM2沙箱中捕获组应正常工作', async () => {
      const pattern = '(\\w+)@(\\w+)\\.(\\w+)'
      const targets = ['test@example.com', 'invalid-email', 'user@domain.org']
      
      const result = await calculateScore(pattern, targets, [])
      
      expect(result.isValid).toBe(true)
      expect(result.matchedTargets).toContain('test@example.com')
      expect(result.matchedTargets).toContain('user@domain.org')
    })
  })

  describe('额外安全测试', () => {
    it('过多的零宽断言应被拒绝', async () => {
      const lookaroundPattern = '(?=a)(?=b)(?=c)(?=d)(?=e)(?=f)'
      const result = await validatePattern(lookaroundPattern)
      
      expect(result.isValid).toBe(false)
      expect(result.error).toContain('零宽断言')
    })

    it('过长的正则表达式应被拒绝', async () => {
      const longPattern = 'a'.repeat(600)
      const result = await validatePattern(longPattern)
      
      expect(result.isValid).toBe(false)
      expect(result.error).toContain('过长')
    })

    it('过多的反向引用应被拒绝', async () => {
      const backrefPattern = '(a)(b)(c)(d)\\1\\2\\3\\4'
      const result = await validatePattern(backrefPattern)
      
      expect(result.isValid).toBe(false)
      expect(result.error).toContain('反向引用')
    })
  })
})
