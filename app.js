// Mock parties data (load from backend in real app)
const parties = [
    {
        "id": "bjp",
        "name": "BJP",
        "icon": '<svg width="60" height="60"><circle cx="30" cy="30" r="25" fill="#FF9933"/><text x="30" y="35" text-anchor="middle" fill="white" font-weight="bold">BJP</text></svg>',
        "history": "Founded in 1980 as Bharatiya Janata Party, focusing on nationalism and development.",
        "manifesto": ["Development", "National security"],
        "votesByYear": [30, 34, 36, 40],
        "regions": [{"name": "Uttar Pradesh", "pct": 38}, {"name": "Madhya Pradesh", "pct": 45}]
    },
    {
        "id": "sp",
        "name": "SP",
        "icon": '<svg width="60" height="60"><circle cx="30" cy="30" r="25" fill="#00BFFF"/><text x="30" y="35" text-anchor="middle" fill="white" font-weight="bold">SP</text></svg>',
        "history": "Samajwadi Party, a regional party founded in 1992, emphasizing social welfare.",
        "manifesto": ["Agriculture", "Social welfare"],
        "votesByYear": [10, 12, 11, 14],
        "regions": [{"name": "Uttar Pradesh", "pct": 18}]
    },
    {
        "id": "congress",
        "name": "Congress",
        "icon": '<svg width="60" height="60"><circle cx="30" cy="30" r="25" fill="#008000"/><text x="30" y="35" text-anchor="middle" fill="white" font-weight="bold">INC</text></svg>',
        "history": "Indian National Congress, founded in 1885, a major national party promoting secularism and welfare.",
        "manifesto": ["Secularism", "Welfare programs"],
        "votesByYear": [25, 28, 30, 32],
        "regions": [{"name": "Kerala", "pct": 40}, {"name": "Rajasthan", "pct": 35}]
    },
    {
        "id": "rjd",
        "name": "RJD",
        "icon": '<svg width="60" height="60"><circle cx="30" cy="30" r="25" fill="#FF0000"/><text x="30" y="35" text-anchor="middle" fill="white" font-weight="bold">RJD</text></svg>',
        "history": "Rashtriya Janata Dal, founded in 1997, focusing on social justice and regional issues.",
        "manifesto": ["Social justice", "Regional development"],
        "votesByYear": [8, 9, 10, 12],
        "regions": [{"name": "Bihar", "pct": 25}]
    },
    {
        "id": "aap",
        "name": "AAP",
        "icon": '<svg width="60" height="60"><circle cx="30" cy="30" r="25" fill="#00CED1"/><text x="30" y="35" text-anchor="middle" fill="white" font-weight="bold">AAP</text></svg>',
        "history": "Aam Aadmi Party, founded in 2012, advocating for anti-corruption and citizen welfare.",
        "manifesto": ["Anti-corruption", "Citizen welfare"],
        "votesByYear": [5, 8, 12, 15],
        "regions": [{"name": "Delhi", "pct": 50}]
    }
];

// Global vars
let currentSlide = 0;
let voteCounts = {}; // Will be fetched from backend

// Init app
document.addEventListener('DOMContentLoaded', async () => {
    initIntro();
    initOnboarding();
    await fetchVoteCounts(); // Fetch initial counts
    renderPartyGrid();
});

// Fetch vote counts from backend
async function fetchVoteCounts() {
    try {
        const response = await fetch('/api/votes');
        voteCounts = await response.json();
    } catch (error) {
        console.error('Error fetching votes:', error);
        voteCounts = { bjp: 150, sp: 120, congress: 100, rjd: 80, aap: 60 }; // Fallback
    }
}

// Intro animation
function initIntro() {
    gsap.fromTo('#logo', { scale: 0, opacity: 0, rotation: -180 }, { scale: 1, opacity: 1, rotation: 0, duration: 1.5, ease: "back.out(1.7)" });
    gsap.fromTo('#app-name', { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 1, delay: 0.5 });
    setTimeout(() => {
        document.getElementById('intro').classList.add('hidden');
        document.getElementById('app').classList.remove('hidden');
    }, 2000);
}

// Onboarding
function initOnboarding() {
    const slides = document.getElementById('slides');
    const progressDots = document.querySelectorAll('#progress div');

    document.getElementById('start-btn').addEventListener('click', () => nextSlide());
    document.getElementById('next-name').addEventListener('click', () => nextSlide());
    document.getElementById('next-age').addEventListener('click', () => nextSlide());
    document.getElementById('next-city').addEventListener('click', () => nextSlide());
    document.getElementById('next-aadhaar').addEventListener('click', () => nextSlide());
    document.getElementById('accept-cookies').addEventListener('click', () => {
        document.getElementById('onboarding').classList.add('hidden');
        document.getElementById('party-grid').classList.remove('hidden');
    });

    // Keyboard support
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') nextSlide();
    });

    function nextSlide() {
        if (currentSlide < 5) {
            currentSlide++;
            slides.style.transform = `translateX(-${currentSlide * 100}%)`;
            updateProgress();
        }
    }

    function updateProgress() {
        progressDots.forEach((dot, i) => {
            dot.classList.toggle('bg-orange-500', i <= currentSlide);
        });
    }
}

// Party grid
function renderPartyGrid() {
    const grid = document.getElementById('party-grid');
    grid.innerHTML = ''; // Clear existing
    parties.forEach(party => {
        const card = document.createElement('div');
        card.className = 'party-card bg-gradient-to-br from-gray-800 to-gray-900 p-6 rounded-2xl text-center cursor-pointer shadow-lg border border-gray-700';
        const voteCount = voteCounts[party.id] || 0;
        card.innerHTML = `
            <div class="mb-4">${party.icon}</div>
            <h3 class="text-xl font-bold text-white mb-2">${party.name}</h3>
            <p class="text-sm text-gray-300 mb-2">${party.manifesto[0]}</p>
            <p class="text-orange-400 font-semibold">Votes: ${voteCount}</p>
        `;
        card.addEventListener('click', () => openPartyModal(party.id));
        grid.appendChild(card);
    });
}

// Party modal
function openPartyModal(partyId) {
    const party = parties.find(p => p.id === partyId);
    const modal = document.getElementById('party-modal');
    const title = document.getElementById('modal-title');
    const content = document.getElementById('modal-content');
    const voteBtn = document.getElementById('vote-btn');

    title.textContent = party.name;
    const voteCount = voteCounts[party.id] || 0;
    content.innerHTML = `
        <p class="mb-4">${party.history}</p>
        <ul class="mb-4 list-disc list-inside">${party.manifesto.map(item => `<li>${item}</li>`).join('')}</ul>
        <p class="text-orange-400 font-semibold mb-4">Total Votes: ${voteCount}</p>
        <canvas id="chart" class="mb-4"></canvas>
    `;
    renderCharts(party);
    modal.classList.remove('hidden');
    voteBtn.onclick = () => castVote(partyId);
    document.getElementById('close-modal').onclick = () => modal.classList.add('hidden');
}

// Charts
function renderCharts(party) {
    const ctx = document.getElementById('chart').getContext('2d');
    new Chart(ctx, {
        type: 'line',
        data: {
            labels: ['2019', '2020', '2021', '2022'],
            datasets: [{
                label: 'Vote Trend',
                data: party.votesByYear,
                borderColor: '#FF9933',
                fill: false
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: { display: true }
            }
        }
    });
}

// Vote
async function castVote(partyId) {
    const party = parties.find(p => p.id === partyId);
    const btn = document.getElementById('vote-btn');
    btn.classList.add('sparkle');
    setTimeout(() => btn.classList.remove('sparkle'), 1500);

    // Send vote to backend
    try {
        await fetch('/api/vote', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ partyId })
        });
        await fetchVoteCounts(); // Refresh counts
        renderPartyGrid(); // Update grid
    } catch (error) {
        console.error('Error casting vote:', error);
    }

    document.getElementById('confirm-text').textContent = `✨ Aapka vote for ${party.name} recorded. Aapka vote, aapke liye.`;
    document.getElementById('vote-confirm').classList.remove('hidden');
    setTimeout(() => document.getElementById('vote-confirm').classList.add('hidden'), 2000);
}