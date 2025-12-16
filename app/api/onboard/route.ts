import { NextRequest } from 'next/server'

interface DealerInfo {
  companyName: string
  contactName: string
  email: string
  phone: string
  address: string
  businessType: string
  taxId: string
}

interface Agent {
  name: string
  role: string
  tasks: string[]
}

const agents: Agent[] = [
  {
    name: 'Verification Agent',
    role: 'Data Validation',
    tasks: [
      'Validating company information',
      'Verifying contact details',
      'Checking email format and domain',
      'Validating phone number format',
      'Confirming business address',
      'Validating Tax ID format'
    ]
  },
  {
    name: 'Documentation Agent',
    role: 'Document Processing',
    tasks: [
      'Creating dealer profile',
      'Generating onboarding documents',
      'Preparing contract templates',
      'Setting up document repository',
      'Creating welcome package'
    ]
  },
  {
    name: 'Compliance Agent',
    role: 'Regulatory Compliance',
    tasks: [
      'Checking business license requirements',
      'Verifying tax compliance',
      'Reviewing industry regulations',
      'Ensuring data privacy compliance',
      'Validating insurance requirements',
      'Confirming legal entity status'
    ]
  },
  {
    name: 'Setup Agent',
    role: 'System Configuration',
    tasks: [
      'Creating dealer account',
      'Setting up login credentials',
      'Configuring access permissions',
      'Initializing dealer dashboard',
      'Setting up payment integration',
      'Configuring notification preferences',
      'Sending welcome email with credentials'
    ]
  }
]

async function delay(ms: number) {
  return new Promise(resolve => setTimeout(resolve, ms))
}

export async function POST(request: NextRequest) {
  const encoder = new TextEncoder()
  const dealerInfo: DealerInfo = await request.json()

  const stream = new ReadableStream({
    async start(controller) {
      try {
        let totalTasks = 0
        agents.forEach(agent => {
          totalTasks += agent.tasks.length
        })

        let completedTasks = 0
        const messages: string[] = []

        // Send initial message
        messages.push(`Starting onboarding for ${dealerInfo.companyName}`)
        controller.enqueue(
          encoder.encode(
            `data: ${JSON.stringify({
              stage: 'Initializing',
              progress: 0,
              messages: [...messages],
              completed: false,
              agentWorking: null
            })}\n\n`
          )
        )
        await delay(800)

        // Process each agent
        for (const agent of agents) {
          messages.push(`\n🤖 ${agent.name} activated - ${agent.role}`)

          for (const task of agent.tasks) {
            await delay(600 + Math.random() * 800) // Simulate processing time

            messages.push(`  ✓ ${task}`)
            completedTasks++

            const progress = Math.round((completedTasks / totalTasks) * 100)

            controller.enqueue(
              encoder.encode(
                `data: ${JSON.stringify({
                  stage: agent.role,
                  progress,
                  messages: [...messages],
                  completed: false,
                  agentWorking: agent.name
                })}\n\n`
              )
            )
          }

          messages.push(`  ✅ ${agent.name} completed all tasks`)
          await delay(500)
        }

        // Final completion
        messages.push('\n🎉 All agents have completed their tasks')
        messages.push(`✓ Dealer account created for ${dealerInfo.companyName}`)
        messages.push(`✓ Welcome email sent to ${dealerInfo.email}`)
        messages.push(`✓ Dashboard access enabled`)

        controller.enqueue(
          encoder.encode(
            `data: ${JSON.stringify({
              stage: 'Complete',
              progress: 100,
              messages: [...messages],
              completed: true,
              agentWorking: null
            })}\n\n`
          )
        )

        controller.close()
      } catch (error) {
        console.error('Error in onboarding stream:', error)
        controller.error(error)
      }
    }
  })

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      'Connection': 'keep-alive',
    },
  })
}
