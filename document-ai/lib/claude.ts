import Anthropic from '@anthropic-ai/sdk'

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY || '',
})

export async function summarizeDocument(content: string, title: string): Promise<string> {
  try {
    const message = await anthropic.messages.create({
      model: 'claude-3-5-sonnet-20241022',
      max_tokens: 1024,
      messages: [
        {
          role: 'user',
          content: `Please provide a comprehensive summary of the following document titled "${title}".

Focus on:
1. Main topics and key points
2. Important findings or conclusions
3. Any action items or recommendations

Document content:
${content.slice(0, 100000)}` // Limit content length
        }
      ],
    })

    const textContent = message.content.find((block) => block.type === 'text')
    return textContent && 'text' in textContent ? textContent.text : 'Summary could not be generated.'
  } catch (error) {
    console.error('Error generating summary:', error)
    throw new Error('Failed to generate summary')
  }
}

export async function extractKeyInformation(content: string): Promise<string> {
  try {
    const message = await anthropic.messages.create({
      model: 'claude-3-5-sonnet-20241022',
      max_tokens: 512,
      messages: [
        {
          role: 'user',
          content: `Extract the key information from this document in bullet points:\n\n${content.slice(0, 50000)}`
        }
      ],
    })

    const textContent = message.content.find((block) => block.type === 'text')
    return textContent && 'text' in textContent ? textContent.text : 'Could not extract key information.'
  } catch (error) {
    console.error('Error extracting information:', error)
    throw new Error('Failed to extract information')
  }
}
