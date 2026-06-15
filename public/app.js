const USER_ID = 1;

const coinsText = document.getElementById("coins");
const levelText = document.getElementById("level");
const energyText = document.getElementById("energy");
const resultText = document.getElementById("result");

async function loadPlayer() {

    const response =
        await fetch(`http://localhost:3000/coins/${USER_ID}`);

    const data =
        await response.json();

    coinsText.innerHTML =
        `💰 ${data.coins}`;

    levelText.innerHTML =
        `⭐ Nível ${data.level}`;

    energyText.innerHTML =
        `🔋 ${data.energy}/5`;
}

document
.querySelectorAll(".chest")
.forEach(chest => {

    chest.addEventListener("click", async () => {

        const response =
            await fetch(
                `http://localhost:3000/open-chest/${USER_ID}`,
                {
                    method: "POST"
                }
            );

        const data =
            await response.json();

        if (data.error) {

            resultText.innerHTML =
                "❌ Você está sem energia.";

            return;
        }

        resultText.innerHTML =
            `🎁 Você ganhou ${data.reward} moedas!`;

        coinsText.innerHTML =
            `💰 ${data.total}`;

        levelText.innerHTML =
            `⭐ Nível ${data.level}`;

        energyText.innerHTML =
            `🔋 ${data.energy}/5`;
    });

});

loadPlayer();