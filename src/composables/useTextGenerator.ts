import { faker } from '@faker-js/faker'

const symbols = '!@#$%^&*()_+-=[]{}|;:,.<>?'

export function useTextGenerator() {
  const generateWords = (lines: number): string => {
    const wordsPerLine = 12
    const totalWords = lines * wordsPerLine
    const result: string[] = []
    
    for (let i = 0; i < totalWords; i++) {
      result.push(faker.word.sample())
    }
    
    return result.join(' ')
  }

  const generateNumbers = (lines: number): string => {
    const numbersPerLine = 15
    const totalNumbers = lines * numbersPerLine
    const result: string[] = []
    
    for (let i = 0; i < totalNumbers; i++) {
      result.push(faker.number.int({ min: 0, max: 9999 }).toString())
    }
    
    return result.join(' ')
  }

  const generateSymbols = (lines: number): string => {
    const symbolsPerLine = 20
    const totalSymbols = lines * symbolsPerLine
    const result: string[] = []
    
    for (let i = 0; i < totalSymbols; i++) {
      const randomIndex = Math.floor(Math.random() * symbols.length)
      result.push(symbols[randomIndex])
    }
    
    return result.join(' ')
  }

  const generateRandom = (lines: number): string => {
    const charsPerLine = 25
    const totalChars = lines * charsPerLine
    const allChars = faker.word.words(50).replace(/\s/g, '') + symbols + '0123456789'
    const result: string[] = []
    
    for (let i = 0; i < totalChars; i++) {
      const randomIndex = Math.floor(Math.random() * allChars.length)
      result.push(allChars[randomIndex])
    }
    
    return result.join('')
  }

  return {
    generateWords,
    generateNumbers,
    generateSymbols,
    generateRandom
  }
}