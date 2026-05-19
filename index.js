let firstCard = undefined;
let secondCard = undefined;

let lockBoard = false;

let clicks = 0;

let pairsMatched = 0;

let totalPairs = 3;

let pairsLeft = 3;

let gameStarted = false;

let timeLeft = 30;

let timerInterval = undefined;

let difficultySettings = {
  easy: {
    pairs: 3,
    time: 30,
  },
  medium: {
    pairs: 4,
    time: 45,
  },
  hard: {
    pairs: 6,
    time: 60,
  },
};

function setup() {
  $(document).on("click", ".card", function () {
    if (lockBoard) {
      return;
    }

    if ($(this).hasClass("flip")) {
      return;
    }

    if ($(this).hasClass("matched")) {
      return;
    }

    $(this).toggleClass("flip");

    clicks++;

    updateStatus();

    if (!firstCard) firstCard = $(this).find(".front_face")[0];
    else {
      secondCard = $(this).find(".front_face")[0];
      console.log(firstCard, secondCard);
      if (firstCard.src == secondCard.src) {
        console.log("match");

        $(`#${firstCard.id}`).parent().addClass("matched");

        $(`#${secondCard.id}`).parent().addClass("matched");

        pairsMatched++;

        pairsLeft--;

        updateStatus();

        if (pairsMatched === totalPairs) {
          $("#message").text("You Win!");
          gameStarted = false;
        }

        firstCard = undefined;

        secondCard = undefined;
      } else {
        console.log("no match");

        lockBoard = true;

        setTimeout(() => {
          $(`#${firstCard.id}`).parent().removeClass("flip");

          $(`#${secondCard.id}`).parent().removeClass("flip");

          firstCard = undefined;

          secondCard = undefined;

          lockBoard = false;
        }, 1000);
      }
    }
  });

  $("#start_button").on("click", startTimer);

  $("#reset_button").on("click", resetGame);

  $("#theme_button").on("click", function () {
    $("body").toggleClass("dark_theme");
  });

  $("#powerup_button").on("click", usePowerUp);
}

function updateStatus() {
  $("#clicks").text(clicks);
  $("#pairs_left").text(pairsLeft);
  $("#pairs_matched").text(pairsMatched);
  $("#total_pairs").text(totalPairs);
}

function startTimer() {
  clearInterval(timerInterval);

  timerInterval = setInterval(() => {
    timeLeft--;

    $("#timer").text(timeLeft);

    if (timeLeft <= 0) {
      clearInterval(timerInterval);

      $("#message").text("Game Over!");

      lockBoard = true;
    }
  }, 1000);
}

function usePowerUp() {
  $(".card").not(".matched").addClass("flip");

  lockBoard = true;

  setTimeout(() => {
    $(".card").not(".matched").removeClass("flip");

    firstCard = undefined;

    secondCard = undefined;

    lockBoard = false;
  }, 2000);
}

function resetGame() {
  clearInterval(timerInterval);

  const difficulty = $("#difficulty").val();

  totalPairs = difficultySettings[difficulty].pairs;

  timeLeft = difficultySettings[difficulty].time;

  clicks = 0;

  pairsMatched = 0;

  pairsLeft = totalPairs;

  firstCard = undefined;

  secondCard = undefined;

  lockBoard = false;

  $("#message").text("");

  $(".card").removeClass("flip");

  $(".card").removeClass("matched");

  $("#timer").text(timeLeft);

  createCards();
  updateStatus();
}

async function createCards() {
  $("#game_grid").empty();

  const pokemonImages = await getPokemonImages();

  const cardImages = [];

  pokemonImages.forEach((image) => {
    cardImages.push(image);
    cardImages.push(image);
  });

  cardImages.sort(() => Math.random() - 0.5);

  cardImages.forEach((image, index) => {
    $("#game_grid").append(`
      <div class="card">
        <img id="img${index}" class="front_face" src="${image}" alt="">
        <img class="back_face" src="back.webp" alt="">
      </div>
    `);
  });
}

async function getPokemonImages() {
  const pokemonImages = [];

  const usedNumbers = [];

  while (pokemonImages.length < totalPairs) {
    const randomNumber = Math.floor(Math.random() * 151) + 1;

    if (usedNumbers.includes(randomNumber)) {
      continue;
    }

    usedNumbers.push(randomNumber);

    const response = await fetch(
      `https://pokeapi.co/api/v2/pokemon/${randomNumber}`,
    );

    const data = await response.json();

    const image = data.sprites.other["official-artwork"].front_default;

    pokemonImages.push(image);
  }

  return pokemonImages;
}

$(document).ready(setup);
