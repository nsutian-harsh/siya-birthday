export const config = {
  opening: { title: "A little something for you, Siya.", sub: "Because ordinary birthday wishes just wouldn’t be enough.", note: "psst... yes, this is for you.", button: "Open your little surprise →" },
  hero: { photo: "/images/photo-1.jpg", title: ["Happy birthday, Siya,", "you little sunshine."], line: "Another year of being effortlessly adorable, unintentionally hilarious and professionally overthinking absolutely everything.", label: "The main character · today and always", note: "yes, that’s you" },
  eyes: {
    photo: "/images/photo-1.jpg",
    // Eye region as fractions of the photo: left, top, width, height
    crop: { x: 0.285, y: 0.256, w: 0.189, h: 0.076 },
    title: "Some things deserve a closer look.", sub: "And some details are simply too beautiful to overlook.",
  },
  // In order of prominence: the gallery shows the first one largest
  moments: [
    { src: "/images/photo-2.jpg", caption: "One of those little moments worth keeping." },
    { src: "/images/photo-1.jpg", caption: "Evidence that being cute is apparently effortless." },
    { src: "/images/photo-3.jpg", caption: "Certified main character energy." },
  ],
  // photo-4.jpg to photo-13.jpg. Add your own captions between the quotes.
  album: Array.from({ length: 10 }, (_, i) => ({ src: `/images/photo-${i + 4}.jpg`, caption: "" })),
  surprise: { button: "Final surprise ✦", passcode: "23122006", prompt: "One last thing. Enter your birthdate.", hint: "DDMMYYYY", wrong: "Not quite. Try again.", video: "/video/final.mp4", music: "/audio/videomusic.mp3" },
  dimensions: [
    { title: "The cuteness", text: "Some people try to be adorable. You just exist.", doodle: "✿" },
    { title: "The chaos", text: "A little unpredictable, a little hilarious, and never boring.", doodle: "↯" },
    { title: "The overthinking", text: "Your brain really said: let’s analyse a situation that hasn’t even happened yet.", doodle: "➰" },
    { title: "The sunshine", text: "That lively little energy that makes everything feel a bit brighter.", doodle: "☼" },
  ],
  letter: {
    title: "Okay, jokes aside...",
    paragraphs: [
      "Happy birthday, Siya. You have a way of being lively that doesn’t feel like effort. You’re funny, you’re cheerful, and things are more interesting with you around. That’s worth saying out loud.",
      "I also know your mind likes to work overtime. It can replay, predict and double-check until a small thing needs its own committee. I hope this year gives it a few evenings off. You don’t have to solve everything in advance to be allowed to enjoy it.",
      "You deserve happiness that feels easy, peace that stays a while, and experiences that are as good as they looked in your head, or better.",
      "So here’s to a year of proper laughter, growth you can feel proud of, unexpected adventures and plenty of reasons to smile.",
    ],
    closing: "With a little extra thought put into this one.",
    signature: "— Someone who wanted to make your day a little more special.",
  },
  finale: { title: "And before you go...", reveal: "Never stop being that wonderfully weird, funny, lively and adorable version of yourself.", wish: "Happy birthday, Siya!", button: "Replay this little experience ↗" },
  music: "/audio/music.mp3",
};
