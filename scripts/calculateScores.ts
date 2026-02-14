import { prisma } from '../lib/prisma'

const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms))

// Calculate average of an array
function average(values: number[]): number {
  return values.reduce((a, b) => a + b, 0) / values.length
}

// Fetch real NFL stats with proper ESPN scoring
async function calculateNFLScores() {
  console.log('Fetching real NFL stats...')
  
  const players = await prisma.player.findMany({
    where: { sport: 'NFL' }
  })
  
  const playerStats = []
  
  for (const player of players) {
    await delay(100)
    
    try {
      const espnId = player.externalId.replace('nfl-', '')
      
      const response = await fetch(
        `https://site.api.espn.com/apis/common/v3/sports/football/nfl/athletes/${espnId}/statistics`
      )
      
      if (!response.ok) continue
      
      const data = await response.json()
      let fantasyPoints = 0
      
      if (data.statistics?.splits?.categories) {
        for (const category of data.statistics.splits.categories) {
          for (const stat of category.statistics || []) {
            // Passing
            if (stat.name === 'passingYards') fantasyPoints += stat.value * 0.04
            if (stat.name === 'passingTouchdowns') fantasyPoints += stat.value * 4
            if (stat.name === 'interceptions') fantasyPoints += stat.value * -2
            
            // Rushing
            if (stat.name === 'rushingYards') fantasyPoints += stat.value * 0.1
            if (stat.name === 'rushingTouchdowns') fantasyPoints += stat.value * 6
            
            // Receiving
            if (stat.name === 'receivingYards') fantasyPoints += stat.value * 0.1
            if (stat.name === 'receivingTouchdowns') fantasyPoints += stat.value * 6
            if (stat.name === 'receptions') fantasyPoints += stat.value * 1 // PPR
            
            // Fumbles
            if (stat.name === 'fumblesLost') fantasyPoints += stat.value * -2
          }
        }
      }
      
      playerStats.push({
        playerId: player.id,
        playerName: player.name,
        points: fantasyPoints
      })
      
    } catch (error) {
     console.log(`Error fetching stats for ${player.name}, skipping...`)
    }
  }
  
  console.log(`✓ NFL: ${playerStats.length} players scored`)
  return playerStats
}

// Fetch real NBA stats with proper Yahoo scoring
async function calculateNBAScores() {
  console.log('Fetching real NBA stats...')
  
  const players = await prisma.player.findMany({
    where: { sport: 'NBA' }
  })
  
  const playerStats = []
  
  for (const player of players) {
    await delay(100)
    
    try {
      const espnId = player.externalId.replace('nba-', '')
      
      const response = await fetch(
        `https://site.api.espn.com/apis/common/v3/sports/basketball/nba/athletes/${espnId}/statistics`
      )
      
      if (!response.ok) continue
      
      const data = await response.json()
      let fantasyPoints = 0
      
      if (data.statistics?.splits?.categories) {
        for (const category of data.statistics.splits.categories) {
          for (const stat of category.statistics || []) {
            if (stat.name === 'points') fantasyPoints += stat.value * 1
            if (stat.name === 'assists') fantasyPoints += stat.value * 1.5
            if (stat.name === 'totalRebounds') fantasyPoints += stat.value * 1.2
            if (stat.name === 'steals') fantasyPoints += stat.value * 3
            if (stat.name === 'blocks') fantasyPoints += stat.value * 3
            if (stat.name === 'turnovers') fantasyPoints += stat.value * -1
            if (stat.name === 'fieldGoalsMade') fantasyPoints += stat.value * 2
            if (stat.name === 'fieldGoalsAttempted') fantasyPoints += stat.value * -1 // Missed = attempted - made
            if (stat.name === 'fieldGoalsMade') fantasyPoints += stat.value * 1 // FG made gets extra point
            if (stat.name === 'threePointFieldGoalsMade') fantasyPoints += stat.value * 1 // 3PT bonus
          }
        }
      }
      
      playerStats.push({
        playerId: player.id,
        playerName: player.name,
        points: fantasyPoints
      })
      
    } catch (error) {
      // Skip
    }
  }
  
  console.log(`✓ NBA: ${playerStats.length} players scored`)
  return playerStats
}

// Fetch real NHL stats with proper ESPN scoring
async function calculateNHLScores() {
  console.log('Fetching real NHL stats...')
  
  const players = await prisma.player.findMany({
    where: { sport: 'NHL' }
  })
  
  const playerStats = []
  
  for (const player of players) {
    await delay(500)
    
    try {
      const nhlId = player.externalId.replace('nhl-', '')
      
      const response = await fetch(
        `https://api-web.nhle.com/v1/player/${nhlId}/landing`
      )
      
      if (!response.ok) continue
      
      const data = await response.json()
      let fantasyPoints = 0
      
      // Skaters
      if (data.featuredStats?.regularSeason?.subSeason) {
        const stats = data.featuredStats.regularSeason.subSeason
        
        if (stats.goals) fantasyPoints += stats.goals * 3 // Goals = 3pts
        if (stats.assists) fantasyPoints += stats.assists * 2 // Assists = 2pts
        if (stats.plusMinus) fantasyPoints += stats.plusMinus * 1 // +/- = 1pt each
        if (stats.powerPlayGoals) fantasyPoints += stats.powerPlayGoals * 1 // PPG bonus
        if (stats.shorthandedGoals) fantasyPoints += stats.shorthandedGoals * 2 // SHG bonus
        if (stats.shots) fantasyPoints += stats.shots * 0.5 // Shots = 0.5pts
      }
      
      // Goalies (different scoring)
      if (data.position === 'G' && data.featuredStats?.regularSeason?.subSeason) {
        const stats = data.featuredStats.regularSeason.subSeason
        fantasyPoints = 0 // Reset for goalie scoring
        
        if (stats.wins) fantasyPoints += stats.wins * 5
        if (stats.saves) fantasyPoints += stats.saves * 0.2
        if (stats.goalsAgainst) fantasyPoints += stats.goalsAgainst * -1
        if (stats.shutouts) fantasyPoints += stats.shutouts * 3
      }
      
      playerStats.push({
        playerId: player.id,
        playerName: player.name,
        points: fantasyPoints
      })
      
    } catch (error) {
      // Skip
    }
  }
  
  console.log(`✓ NHL: ${playerStats.length} players scored`)
  return playerStats
}

// Fetch real MLB stats with proper Yahoo scoring
async function calculateMLBScores() {
  console.log('Fetching real MLB stats...')
  
  const players = await prisma.player.findMany({
    where: { sport: 'MLB' }
  })
  
  const playerStats = []
  
  for (const player of players) {
    await delay(100)
    
    try {
      const mlbId = player.externalId.replace('mlb-', '')
      
      const response = await fetch(
        `https://statsapi.mlb.com/api/v1/people/${mlbId}/stats?stats=season&season=2024`
      )
      
      if (!response.ok) continue
      
      const data = await response.json()
      let fantasyPoints = 0
      
      if (data.stats?.[0]?.splits?.[0]?.stat) {
        const stats = data.stats[0].splits[0].stat
        
        // Hitting stats
        if (stats.hits && stats.doubles && stats.triples && stats.homeRuns) {
          const singles = stats.hits - stats.doubles - stats.triples - stats.homeRuns
          fantasyPoints += singles * 1
        }
        if (stats.doubles) fantasyPoints += stats.doubles * 2
        if (stats.triples) fantasyPoints += stats.triples * 3
        if (stats.homeRuns) fantasyPoints += stats.homeRuns * 4
        if (stats.rbi) fantasyPoints += stats.rbi * 1
        if (stats.runs) fantasyPoints += stats.runs * 1
        if (stats.stolenBases) fantasyPoints += stats.stolenBases * 2
        if (stats.baseOnBalls) fantasyPoints += stats.baseOnBalls * 1
        if (stats.strikeOuts) fantasyPoints += stats.strikeOuts * -1
        
        // Pitching stats
        if (stats.wins) fantasyPoints += stats.wins * 5
        if (stats.losses) fantasyPoints += stats.losses * -5
        if (stats.saves) fantasyPoints += stats.saves * 5
        if (stats.strikeOuts) fantasyPoints += stats.strikeOuts * 1
        if (stats.inningsPitched) fantasyPoints += stats.inningsPitched * 3
        if (stats.hits) fantasyPoints += stats.hits * -1 // Hits allowed
        if (stats.earnedRuns) fantasyPoints += stats.earnedRuns * -2
        if (stats.baseOnBalls) fantasyPoints += stats.baseOnBalls * -1 // Walks allowed
      }
      
      playerStats.push({
        playerId: player.id,
        playerName: player.name,
        points: fantasyPoints
      })
      
    } catch (error) {
      // Skip
    }
  }
  
  console.log(`✓ MLB: ${playerStats.length} players scored`)
  return playerStats
}

async function main() {
  console.log('Starting score calculation with ESPN/Yahoo scoring + normalization...\n')
  
  try {
    // Fetch all players with standard scoring
    const [nflScores, nbaScores] = await Promise.all([
      calculateNFLScores(),
      calculateNBAScores(),
    //   calculateNHLScores(),
    //   calculateMLBScores()
    ])
    
    // Calculate average points per sport
    const avgNFL = average(nflScores.map(p => p.points))
    const avgNBA = average(nbaScores.map(p => p.points))
    // const avgNHL = average(nhlScores.map(p => p.points))
    // const avgMLB = average(mlbScores.map(p => p.points))
    
    console.log(`\n📈 Average Fantasy Points by Sport (Standard Scoring):`)
    console.log(`NFL: ${avgNFL.toFixed(2)} points`)
    console.log(`NBA: ${avgNBA.toFixed(2)} points`)
    // console.log(`NHL: ${avgNHL.toFixed(2)} points`)
    // console.log(`MLB: ${avgMLB.toFixed(2)} points`)
    
    // Calculate global average
    const globalAverage = (avgNFL + avgNBA) / 2
    
    console.log(`\n🌐 Global Average: ${globalAverage.toFixed(2)} points`)
    
    // Calculate multipliers to normalize to global average
    const nflMultiplier = globalAverage / avgNFL
    const nbaMultiplier = globalAverage / avgNBA
    // const nhlMultiplier = globalAverage / avgNHL
    // const mlbMultiplier = globalAverage / avgMLB
    
    console.log(`\n⚖️  Sport Multipliers (to normalize to ${globalAverage.toFixed(2)}):`)
    console.log(`NFL: ${nflMultiplier.toFixed(3)}x`)
    console.log(`NBA: ${nbaMultiplier.toFixed(3)}x`)
    // console.log(`NHL: ${nhlMultiplier.toFixed(3)}x`)
    // console.log(`MLB: ${mlbMultiplier.toFixed(3)}x`)
    
    // Apply multipliers and create normalized scores
    const normalizedNFL = nflScores.map(p => ({
      ...p,
      normalizedPoints: p.points * nflMultiplier
    }))
    
    const normalizedNBA = nbaScores.map(p => ({
      ...p,
      normalizedPoints: p.points * nbaMultiplier
    }))
    
    
    // Verify normalization worked
    const verifyNFL = average(normalizedNFL.map(p => p.normalizedPoints))
    const verifyNBA = average(normalizedNBA.map(p => p.normalizedPoints))
    // const verifyNHL = average(normalizedNHL.map(p => p.normalizedPoints))
    // const verifyMLB = average(normalizedMLB.map(p => p.normalizedPoints))
    
    console.log(`\n✅ Normalized Averages (should all be ~${globalAverage.toFixed(2)}):`)
    console.log(`NFL: ${verifyNFL.toFixed(2)} points`)
    console.log(`NBA: ${verifyNBA.toFixed(2)} points`)
    // console.log(`NHL: ${verifyNHL.toFixed(2)} points`)
    // console.log(`MLB: ${verifyMLB.toFixed(2)} points`)
    
    console.log(`\n📊 Players Scored:`)
    console.log(`NFL: ${nflScores.length}`)
    console.log(`NBA: ${nbaScores.length}`)
    // console.log(`NHL: ${nhlScores.length}`)
    // console.log(`MLB: ${mlbScores.length}`)
    console.log(`Total: ${nflScores.length + nbaScores.length}`)
    
    // Example: Show top 5 players from each sport after normalization
    console.log(`\n🏆 Top 5 Players Per Sport (Normalized):`)
    
    console.log(`\nNFL:`)
    normalizedNFL.sort((a, b) => b.normalizedPoints - a.normalizedPoints).slice(0, 5).forEach((p, i) => {
      console.log(`${i+1}. ${p.playerName}: ${p.points.toFixed(1)} raw → ${p.normalizedPoints.toFixed(1)} normalized`)
    })
    
    console.log(`\nNBA:`)
    normalizedNBA.sort((a, b) => b.normalizedPoints - a.normalizedPoints).slice(0, 5).forEach((p, i) => {
      console.log(`${i+1}. ${p.playerName}: ${p.points.toFixed(1)} raw → ${p.normalizedPoints.toFixed(1)} normalized`)
    })
    
    // console.log(`\nNHL:`)
    // normalizedNHL.sort((a, b) => b.normalizedPoints - a.normalizedPoints).slice(0, 5).forEach((p, i) => {
    //   console.log(`${i+1}. ${p.playerName}: ${p.points.toFixed(1)} raw → ${p.normalizedPoints.toFixed(1)} normalized`)
    // })
    
    // console.log(`\nMLB:`)
    // normalizedMLB.sort((a, b) => b.normalizedPoints - a.normalizedPoints).slice(0, 5).forEach((p, i) => {
    //   console.log(`${i+1}. ${p.playerName}: ${p.points.toFixed(1)} raw → ${p.normalizedPoints.toFixed(1)} normalized`)
    // })
    
  } catch (error) {
    console.error('Error calculating scores:', error)
  } finally {
    await prisma.$disconnect()
  }
}

main()