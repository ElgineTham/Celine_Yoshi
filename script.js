(function () {
  "use strict";

  const speechBubble = document.getElementById("speechBubble");
  const yoshiMessage = document.getElementById("yoshiMessage");
  const yoshi = document.getElementById("yoshi");
  const happinessFill = document.getElementById("happinessFill");
  const happinessValue = document.getElementById("happinessValue");
  const friendshipLevelEl = document.getElementById("friendshipLevel");
  const friendshipHintEl = document.getElementById("friendshipHint");
  const levelUpOverlay = document.getElementById("levelUpOverlay");

  let happiness = 50;
  let friendshipLevel = 1;
  const MIN_HAPPINESS = 0;
  const MAX_HAPPINESS = 100;

  const LEVEL_UP_MESSAGES = [
    "We're even closer now! Best friends forever! 💚",
    "Level up! I love you so much!",
    "Our bond is stronger! *happy dance*",
    "We're the best team! Thank you for being there!",
  ];

  const FEEL_RESPONSES = [
    "I feel so happy because you're here! 💚",
    "Super good! Ready to go on an adventure with you!",
    "A little sleepy... but still want to play!",
    "Full of love! It's Valentine's Day! 💕",
    "Like the luckiest Yoshi ever. I have you!",
    "Cozy and warm. Today is a good day!",
    "Excited! What are we gonna do together?",
    "So loved. You always take care of me! 💚",
    "Elgine wanted me to tell you this: 'I LOVE YOU SO MUCH' ❤️"
  ];

  const FOOD_OPTIONS = [
    { name: "red mushroom", emoji: "🍄", key: "red" },
    { name: "green mushroom", emoji: "🍄", key: "green" },
    { name: "goomba", emoji: "🍄", key: "goomba" },
  ];

  /** Current food Yoshi wants (set when user clicks "What would you like to eat?"). Null until they ask. */
  let currentCraving = null;

  /** Timestamp (ms) when Yoshi was last fed. 0 = never / ready to eat. */
  let lastFedAt = 0;
  const FEED_COOLDOWN_MS = 30 * 1000;

  const feedReadyWrap = document.getElementById("feedReadyWrap");
  const feedReadyLabel = document.getElementById("feedReadyLabel");
  const feedRedBtn = document.getElementById("feedRed");
  const feedGreenBtn = document.getElementById("feedGreen");
  const feedGoombaBtn = document.getElementById("feedGoomba");

  const FEED_RESPONSES = {
    red: [
      "Mmm, red mushroom! So yummy! *nom nom*",
      "Red mushroom! My favorite color! 💚",
      "Thank you! I love red mushrooms!",
    ],
    green: [
      "Green mushroom! Just like me! *happy wiggle*",
      "So tasty! Green power! 💚",
      "Yoshi loves green mushroom! Thank you!",
    ],
    goomba: [
      "Goomba! So good! *happy dance*",
      "I love goomba! You're the best!",
      "Yum! Goomba makes me so happy!",
    ],
  };

  function setMessage(text) {
    yoshiMessage.textContent = text;
  }

  function updateFriendshipDisplay() {
    friendshipLevelEl.textContent = friendshipLevel;
  }

  function showLevelUpLabel() {
    levelUpOverlay.classList.add("level-up-overlay--visible");
    levelUpOverlay.setAttribute("aria-hidden", "false");
    setTimeout(function () {
      levelUpOverlay.classList.remove("level-up-overlay--visible");
      levelUpOverlay.setAttribute("aria-hidden", "true");
    }, 2200);
  }

  function updateHappiness(change) {
    let leveledUp = false;
    happiness = Math.max(MIN_HAPPINESS, Math.min(MAX_HAPPINESS, happiness + change));
    if (happiness >= MAX_HAPPINESS) {
      happiness = MIN_HAPPINESS;
      friendshipLevel += 1;
      leveledUp = true;
      updateFriendshipDisplay();
      say(randomChoice(LEVEL_UP_MESSAGES));
      yoshiReaction("happy");
      showLevelUpLabel();
    }
    const pct = Math.round(happiness);
    happinessFill.style.width = pct + "%";
    happinessValue.textContent = pct + "%";
    return leveledUp;
  }

  function yoshiReaction(className) {
    yoshi.classList.remove("happy", "eating");
    yoshi.offsetHeight;
    yoshi.classList.add(className);
    setTimeout(function () {
      yoshi.classList.remove(className);
    }, 800);
  }

  function say(text) {
    setMessage(text);
  }

  function randomChoice(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  document.getElementById("btnHowFeel").addEventListener("click", function () {
    say(randomChoice(FEEL_RESPONSES));
    yoshiReaction("happy");
  });

  document.getElementById("btnWhatEat").addEventListener("click", function () {
    const pick = randomChoice(FOOD_OPTIONS);
    currentCraving = pick.key;
    say("I'd love some " + pick.name + " " + pick.emoji + " !");
    yoshiReaction("happy");
  });

  function getFoodName(key) {
    const opt = FOOD_OPTIONS.find(function (o) { return o.key === key; });
    return opt ? opt.name : key;
  }

  function isFeedOnCooldown() {
    if (lastFedAt === 0) return false;
    return Date.now() - lastFedAt < FEED_COOLDOWN_MS;
  }

  function getCooldownSecondsLeft() {
    if (lastFedAt === 0) return 0;
    const elapsed = Date.now() - lastFedAt;
    if (elapsed >= FEED_COOLDOWN_MS) return 0;
    return Math.ceil((FEED_COOLDOWN_MS - elapsed) / 1000);
  }

  function updateFeedReadyIndicator() {
    const onCooldown = isFeedOnCooldown();
    const secondsLeft = getCooldownSecondsLeft();
    feedRedBtn.disabled = onCooldown;
    feedGreenBtn.disabled = onCooldown;
    feedGoombaBtn.disabled = onCooldown;
    if (onCooldown) {
      feedReadyLabel.textContent = "SUPER FULL! Please wait " + secondsLeft + " second" + (secondsLeft === 1 ? "" : "s");
    } else {
      feedReadyLabel.textContent = "I'm hungry now, NOM NOM PLEASE!";
    }
  }

  setInterval(updateFeedReadyIndicator, 1000);
  updateFeedReadyIndicator();

  function feed(foodKey) {
    if (currentCraving === null) {
      say("Ask me what I want to eat first! 💚");
      return;
    }
    if (foodKey !== currentCraving) {
      say("I don't want to eat that right now! I wanted " + getFoodName(currentCraving) + "!");
      return;
    }
    if (isFeedOnCooldown()) {
      say("I'm still full! Wait " + getCooldownSecondsLeft() + " more second" + (getCooldownSecondsLeft() === 1 ? "" : "s") + "!");
      return;
    }
    const messages = FEED_RESPONSES[foodKey];
    if (!messages) return;
    lastFedAt = Date.now();
    currentCraving = null;
    const leveledUp = updateHappiness(10);
    if (!leveledUp) {
      say(randomChoice(messages));
      yoshiReaction("eating");
    }
    updateFeedReadyIndicator();
  }

  document.getElementById("feedRed").addEventListener("click", function () {
    feed("red");
  });
  document.getElementById("feedGreen").addEventListener("click", function () {
    feed("green");
  });
  document.getElementById("feedGoomba").addEventListener("click", function () {
    feed("goomba");
  });

  happinessFill.style.width = happiness + "%";
  happinessValue.textContent = happiness + "%";
})();
