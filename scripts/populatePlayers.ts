import { prisma } from '../lib/prisma'

// Helper function to delay between requests
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms))

// ESPN API for NFL players
async function fetchNFLPlayers() {
  console.log('Fetching NFL players...')
  try {
    const response = await fetch(
      'https://site.api.espn.com/apis/site/v2/sports/football/nfl/teams'
    )
    const data = await response.json()
    
    const players = []
    
    // Defensive positions to exclude
    const bannedPositions = ['CB', 'S', 'LB', 'DE', 'DT', 'NT', 'OLB', 'MLB', 'ILB', 'FS', 'SS', 'DB', 'DL','K','P','LS','EDGE','DEF']
    
    for (const team of data.sports[0].leagues[0].teams) {
      const teamId = team.team.id
      const teamName = team.team.displayName
      
      await delay(100) // Small delay between requests
      
      const rosterResponse = await fetch(
        `https://site.api.espn.com/apis/site/v2/sports/football/nfl/teams/${teamId}/roster`
      )
      const rosterData = await rosterResponse.json()
      
      for (const athlete of rosterData.athletes || []) {
        if (athlete.items && Array.isArray(athlete.items)) {
          for (const item of athlete.items) {
            const position = item.position?.abbreviation || 'UNKNOWN'
            
            // Skip defensive players
            if (!bannedPositions.includes(position)) {
              players.push({
                name: item.fullName,
                sport: 'NFL',
                position: position,
                team: teamName,
                externalId: `nfl-${item.id}`
              })
            }
          }
        }
      }
    }
    
    console.log(`Found ${players.length} NFL players (offense only)`)
    return players
  } catch (error) {
    console.error('Error fetching NFL players:', error)
    return []
  }
}

// ESPN API for NBA
// ESPN API for NBA
async function fetchNBAPlayers() {
  console.log('Fetching NBA players...')
  
  try {
    const response = await fetch(
      'https://site.api.espn.com/apis/site/v2/sports/basketball/nba/teams'
    )
    const data = await response.json()
    
    const players = []
    let teamCount = 0
    
    for (const team of data.sports[0].leagues[0].teams) {
      const teamId = team.team.id
      const teamName = team.team.displayName
      
      await delay(200) // Delay between requests
      
      try {
        const rosterResponse = await fetch(
          `https://site.api.espn.com/apis/site/v2/sports/basketball/nba/teams/${teamId}/roster`
        )
        const rosterData = await rosterResponse.json()
        
        // Normalize possible roster shapes and extract players
        const rosterList = rosterData?.athletes || rosterData?.players || rosterData?.items || []
        for (const athlete of rosterList) {
          if (athlete.items && Array.isArray(athlete.items)) {
            for (const item of athlete.items) {
              players.push({
                name: item.fullName || item.displayName || `${item.firstName || ''} ${item.lastName || ''}`.trim(),
                sport: 'NBA',
                position: item.position?.abbreviation || item.position || item.displayPosition || 'UNKNOWN',
                team: teamName,
                externalId: `nba-${item.id || item.personId || item.playerId}`
              })
            }
          } else {
            players.push({
              name: athlete.fullName || athlete.displayName || `${athlete.firstName || ''} ${athlete.lastName || ''}`.trim(),
              sport: 'NBA',
              position: athlete.position?.abbreviation || athlete.position || athlete.displayPosition || 'UNKNOWN',
              team: teamName,
              externalId: `nba-${athlete.id || athlete.personId || athlete.playerId}`
            })
          }
        }
      } catch (teamError) {
        console.log(`Error fetching roster for ${teamName} (${teamId}), skipping...`)
        continue
      }
    }
    
    console.log(`Found ${players.length} NBA players`)
    return players
  } catch (error) {
    console.error('Error fetching NBA players:', error)
    return []
  }
}

// NHL Official API
async function fetchNHLPlayers() {
  console.log('Fetching NHL players...')
  
  try {
    const teamsResponse = await fetch('https://api-web.nhle.com/v1/standings/now')
    const teamsData = await teamsResponse.json()
    
    const players = []
    console.log(`Found ${teamsData.standings.length} NHL teams`)
    
    for (const standing of teamsData.standings) {
      const teamAbbrev = standing.teamAbbrev.default
      
      await delay(500) // Longer delay for NHL API to avoid rate limiting
      
      try {
        const rosterResponse = await fetch(
          `https://api-web.nhle.com/v1/roster/${teamAbbrev}/current`
        )
        
        if (!rosterResponse.ok) {
          console.log(`Skipping ${teamAbbrev} - got ${rosterResponse.status}`)
          continue
        }
        
        const rosterData = await rosterResponse.json()
        
        // Forwards
        for (const player of (rosterData.forwards || [])) {
          players.push({
            name: `${player.firstName.default} ${player.lastName.default}`,
            sport: 'NHL',
            position: player.positionCode,
            team: teamAbbrev,
            externalId: `nhl-${player.id}`
          })
        }
        
        // Defensemen
        for (const player of (rosterData.defensemen || [])) {
          players.push({
            name: `${player.firstName.default} ${player.lastName.default}`,
            sport: 'NHL',
            position: player.positionCode,
            team: teamAbbrev,
            externalId: `nhl-${player.id}`
          })
        }
        
        // Goalies
        for (const player of (rosterData.goalies || [])) {
          players.push({
            name: `${player.firstName.default} ${player.lastName.default}`,
            sport: 'NHL',
            position: player.positionCode,
            team: teamAbbrev,
            externalId: `nhl-${player.id}`
          })
        }
        
      } catch (teamError) {
        console.log(`Error fetching ${teamAbbrev}, skipping...`)
      }
    }
    
    console.log(`Found ${players.length} NHL players total`)
    return players
  } catch (error) {
    console.error('Error fetching NHL players:', error)
    return []
  }
}

// MLB Stats API
async function fetchMLBPlayers() {
  console.log('Fetching MLB players...')
  
  try {
    const teamsResponse = await fetch('https://statsapi.mlb.com/api/v1/teams?sportId=1')
    const teamsData = await teamsResponse.json()
    
    const players = []
    
    for (const team of teamsData.teams) {
      await delay(100) // Small delay
      
      const rosterResponse = await fetch(
        `https://statsapi.mlb.com/api/v1/teams/${team.id}/roster/Active`
      )
      const rosterData = await rosterResponse.json()
      
      for (const player of (rosterData.roster || [])) {
        players.push({
          name: player.person.fullName,
          sport: 'MLB',
          position: player.position.abbreviation,
          team: team.name,
          externalId: `mlb-${player.person.id}`
        })
      }
    }
    
    console.log(`Found ${players.length} MLB players`)
    return players
  } catch (error) {
    console.error('Error fetching MLB players:', error)
    return []
  }
}

async function main() {
  console.log('Starting player population...')
  
  try {
    // Fetch all players (with error handling per sport)
    const [nflPlayers, nbaPlayers, nhlPlayers, mlbPlayers] = await Promise.all([
      fetchNFLPlayers(),
      fetchNBAPlayers(),
      fetchNHLPlayers(),
      fetchMLBPlayers()
    ])
    
    const allPlayers = [...nflPlayers, ...nbaPlayers, ...nhlPlayers, ...mlbPlayers]
    
    console.log(`\nTotal players to insert: ${allPlayers.length}`)
    
    if (allPlayers.length === 0) {
      console.log('No players to insert!')
      return
    }
    
    // Insert players into database
    let inserted = 0
    for (const player of allPlayers) {
      try {
        const existing = await prisma.player.findFirst({
          where: { externalId: player.externalId }
        })
        if (existing) {
          await prisma.player.update({
            where: { id: existing.id },
            data: player
          })
        } else {
          await prisma.player.create({
            data: player
          })
        }
        inserted++
      } catch (error) {
        console.error(`Error inserting ${player.name}:`, error)
      }
    }
    
    console.log(`\n✅ Successfully inserted ${inserted} players!`)
    
    // Show summary
    const counts = await Promise.all([
      prisma.player.count({ where: { sport: 'NFL' } }),
      prisma.player.count({ where: { sport: 'NBA' } }),
      prisma.player.count({ where: { sport: 'NHL' } }),
      prisma.player.count({ where: { sport: 'MLB' } })
    ])
    
    console.log('\n📊 Player counts in database:')
    console.log(`NFL: ${counts[0]}`)
    console.log(`NBA: ${counts[1]}`)
    console.log(`NHL: ${counts[2]}`)
    console.log(`MLB: ${counts[3]}`)
    console.log(`Total: ${counts.reduce((a, b) => a + b, 0)}`)
    
  } catch (error) {
    console.error('Error populating players:', error)
  } finally {
    await prisma.$disconnect()
  }
}

main()