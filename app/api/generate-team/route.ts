import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

export async function POST() {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.email) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 })
    }

    const user = await prisma.user.findUnique({
      where: { email: session.user.email }
    })

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 })
    }

    // Clear existing draft picks
    await prisma.draftPick.deleteMany({
      where: { userId: user.id }
    })

    // Get random players from each sport
    const nflPlayers = await prisma.player.findMany({
      where: { sport: 'NFL', position: { in: ['QB', 'RB', 'WR', 'TE'] } },
      take: 1000,
    })
    const nbaPlayers = await prisma.player.findMany({
      where: { sport: 'NBA' },
      take: 1000,
    })
    const nhlPlayers = await prisma.player.findMany({
      where: { sport: 'NHL' },
      take: 1000,
    })
    const mlbPlayers = await prisma.player.findMany({
      where: { sport: 'MLB' },
      take: 1000,
    })

    // Shuffle and pick random players
    const shuffleArray = (array: any[]) => {
      const shuffled = [...array]
      for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]]
      }
      return shuffled
    }

    const randomNFL = shuffleArray(nflPlayers).slice(0, 8)
    const randomNBA = shuffleArray(nbaPlayers).slice(0, 8)
    const randomNHL = shuffleArray(nhlPlayers).slice(0, 8)
    const randomMLB = shuffleArray(mlbPlayers).slice(0, 8)

    const allPicks = [
      ...randomNFL,
      ...randomNBA,
      ...randomNHL,
      ...randomMLB
    ]

    // Create draft picks
    let pickNumber = 1
    for (const player of allPicks) {
      await prisma.draftPick.create({
        data: {
          userId: user.id,
          playerId: player.id,
          pickNumber: pickNumber++
        }
      })
    }

    return NextResponse.json({ 
      message: "Team generated successfully!",
      playerCount: allPicks.length
    })
  } catch (error) {
    console.error('Error generating team:', error)
    return NextResponse.json(
      { error: "Failed to generate team" },
      { status: 500 }
    )
  }
}