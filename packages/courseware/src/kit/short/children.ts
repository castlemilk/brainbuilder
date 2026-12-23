import type { KitSource, ShortLesson } from "../types";

const subject = "Child development";
const source = (title: string, by: string, url: string, what: string): KitSource => ({ title, by, url, for: what });
const raising = "Raising Children Network", harvard = "Harvard Center on the Developing Child";
const development = source("Child development: the first five years", raising, "https://raisingchildren.net.au/newborns/development/understanding-development/development-first-five-years", "How the parts of development fit together");
const serve = source("Serve and return", harvard, "https://developingchild.harvard.edu/key-concept/serve-and-return/", "Following a child’s lead and leaving them a turn");
const reading = source("Reading and storytelling with babies and children", raising, "https://raisingchildren.net.au/babies/play-learning/literacy-reading-stories/reading-storytelling", "Following a child’s interest in a book");
const play = source("The science of play", "UNICEF Parenting", "https://www.unicef.org/parenting/child-care/science-of-play", "Giving a hint and leaving the rest");
const calm = source("Time-in: helping toddlers calm down", raising, "https://raisingchildren.net.au/toddlers/behaviour/behaviour-management-tips-tools/time-in-helping-toddlers-calm-down", "Staying close, naming the feeling and keeping people safe");
const screening = source("Developmental monitoring and screening", "US Centers for Disease Control and Prevention", "https://www.cdc.gov/act-early/about/developmental-monitoring-and-screening.html", "What screening is. It describes the United States, and other places organise it differently");
const milestones = source("Milestones", "US Centers for Disease Control and Prevention", "https://www.cdc.gov/act-early/milestones/index.html", "Asking early, and what a checklist can’t do");

export const ballGame: ShortLesson = {
  id: "ecd-notice-the-whole-child", subject, title: "More than a ball game", promise: "see four kinds of growing in one bit of play", minutes: 2, picture: "ball-game", sources: [development],
  sections: [
    { id: "again", title: "“Again!”", blocks: [
      { kind: "check", id: "practice", ask: "A toddler rolls you a ball, watches where it goes, and shouts “Again!” What are they practising?", choices: [
        { text: "Moving, thinking, talking and being with you, all at once", right: true, why: "It’s one small game with all of it in there. You don’t need a separate exercise for each." },
        { text: "Ball skills", why: "Those too. But they also guessed where it would go, asked for more and took turns with you." },
        { text: "Nothing, they’re only playing", why: "At this age, playing is how most of it happens." },
      ] },
    ] },
    { id: "look", title: "Look again", blocks: [
      { kind: "walk", id: "four", feed: { title: "Four things going on in one ball game" }, title: "Slow it down", figure: { kind: "picture", label: "A toddler and a grown-up rolling a ball to each other", picture: "ball-game", spots: [
        { id: "hands", x: 35, y: 50, label: "Hands", body: "Moving: pushing, letting go, sitting without tipping." }, { id: "ball", x: 47, y: 62, label: "Ball", body: "Thinking: where will it stop?" }, { id: "mouth", x: 26, y: 43, label: "“Again!”", body: "Talking: one word that gets a grown-up to do something." }, { id: "you", x: 76, y: 38, label: "You", body: "Being together: my turn, your turn." },
      ], frames: [{ spots: ["hands"] }, { spots: ["ball"] }, { spots: ["mouth"] }, { spots: ["you"] }] }, steps: [
        { title: "Moving", text: "Push, let go, stay upright. That’s arms, hands and balance." },
        { title: "Thinking", text: "They watch to see where it stops. Next time they’ll push a bit harder, or softer." },
        { title: "Talking", text: "“Again!” does a job. A point or a squeal would do it too." },
        { title: "Being together", text: "You wait, they wait. Taking turns with somebody is a big thing to learn." },
      ] },
    ] },
    { id: "try", title: "What you saw, and what you can’t know", blocks: [
      { kind: "sort", id: "rae", ask: "Rae fits two blocks together, says “look!” and smiles when you sit down. Which of these did you see, and which is a guess?", bins: ["You saw it", "It’s a guess"], items: [
        { text: "Rae fitted two blocks together", bin: 0, why: "It happened in front of you." },
        { text: "Rae’s ahead for their age", bin: 1, why: "One moment can’t tell you that, about any child." },
        { text: "Rae wanted you to look", bin: 0, why: "“Look!” says so." },
        { text: "Rae will be good at building things", bin: 1, why: "It’s a nice thought. Nobody knows yet." },
      ] },
    ] },
  ],
  keeps: [{ id: "whole", idea: "One bit of play holds moving, thinking, talking and being together. Enjoy it. It isn’t a test.", ask: "A child stacks cups, knocks them down and looks at you, laughing. What does that tell you?", choices: [{ text: "They’re moving, working something out and sharing it with you", right: true, why: "That’s all in there, in about five seconds." }, { text: "They’re behind, because they knocked them down", why: "Knocking down is half the fun, and one moment isn’t a measure." }, { text: "They need a harder toy", why: "They look happy with cups." }] }],
};

export const busAtTheWindow: ShortLesson = {
  id: "ecd-return-a-childs-cue", subject, title: "The bus at the window", promise: "turn a point or a look into a chat", minutes: 2, picture: "bus-window", sources: [serve],
  sections: [
    { id: "point", title: "Noor points", blocks: [
      { kind: "check", id: "bus", ask: "Noor’s at the window. A bus goes by, and Noor points at it and looks round at you. What do you do?", choices: [
        { text: "“A bus!” Then wait", right: true, why: "You’ve said “I see it too”, and you’ve left room for whatever Noor does next." },
        { text: "“Can you say bus? Buh, buh, bus.”", why: "Noor already told you something, by pointing. This turns a chat into a test." },
        { text: "“Yes, and what colour’s your jumper?”", why: "Noor’s looking at the bus. Start there." },
      ] },
    ] },
    { id: "back", title: "Back and forth", blocks: [
      { kind: "walk", id: "turns", feed: { title: "A chat with hardly any words in it" }, title: "Whose turn is it?", figure: { kind: "timeline", label: "A short exchange between Noor and Ari", events: [
        { when: "1", title: "Noor points at the bus", body: "That’s a turn. It counts as much as a word." }, { when: "2", title: "Ari says “A bus!”", body: "It’s about the thing Noor chose." }, { when: "3", title: "Ari waits", body: "This is the hard part." }, { when: "4", title: "Noor bangs on the glass", body: "Noor’s turn again." }, { when: "5", title: "Noor turns away", body: "That’s an ending, and it’s fine." },
      ], frames: [{ at: 0 }, { at: 1 }, { at: 2 }, { at: 3 }, { at: 4 }] }, steps: [
        { title: "Noor serves", text: "A point, a look or a sound can start it." },
        { title: "Ari sends it back", text: "Short, and about the same thing." },
        { title: "Then nothing", text: "Leave a gap. It feels long to a grown-up. There’s no right number of seconds." },
        { title: "Here it comes again", text: "Noor’s answer is a bang on the window. Ari can answer that too." },
        { title: "All done", text: "When a child looks away or wriggles off, that’s them finishing. Let it finish." },
      ] },
    ] },
    { id: "try", title: "Your turn", blocks: [
      { kind: "check", id: "bird", ask: "Lea points at a bird and looks at you. You say “A bird!” and wait. Lea says nothing, and keeps watching it. Now what?", choices: [
        { text: "Watch it together", right: true, why: "Looking is a turn. You’re already doing the thing." },
        { text: "Ask again until Lea answers", why: "Nobody owes you a word. Lea’s busy with a bird." },
        { text: "Show Lea something better", why: "Lea picked the bird. That’s what makes it a good moment." },
      ] },
      { kind: "aside", tone: "why", title: "You won’t catch them all", text: "Nobody does. A few of these in an ordinary day, at the bus stop or in the bath, is what it looks like." },
    ] },
  ],
  keeps: [{ id: "return", idea: "Answer what they’re looking at, then leave a gap.", ask: "A baby in a high chair stares at the kettle as it clicks off. What would keep the chat going?", choices: [{ text: "“Click! It’s hot now.” Then wait", right: true, why: "It’s about what the baby noticed, and there’s room for a turn." }, { text: "“Look over here at your lunch!”", why: "Lunch can wait two seconds. The kettle’s the interesting thing." }, { text: "Nothing, since babies can’t talk", why: "They can’t yet, and they’re already taking turns with looks and sounds." }] }],
};

export const catBook: ShortLesson = {
  id: "ecd-share-a-book", subject, title: "The cat matters more than the next page", promise: "read a book with a child who won’t turn the page", minutes: 2, picture: "cat-book", sources: [reading, serve],
  sections: [
    { id: "stuck", title: "Stuck on page two", blocks: [
      { kind: "check", id: "cat", ask: "You’re on page two of twelve. Maya points at the cat behind the chair. You read on, and Maya turns back and points at the cat again. What now?", choices: [
        { text: "Stay with the cat", right: true, why: "The cat’s where Maya’s interest is. The other ten pages will still be there." },
        { text: "Say “Cat. Now let’s see what happens next”", why: "It’s kindly meant, but Maya’s told you twice." },
        { text: "Ask Maya to say “cat” before you turn the page", why: "That makes the page a prize for the right answer. Pointing was an answer." },
      ] },
    ] },
    { id: "together", title: "Read it together", blocks: [
      { kind: "worked", id: "chat", title: "One picture, four turns", problem: "Maya’s finger is on the cat. You don’t have to read a word that’s printed there.", steps: [
        { say: "Say what you see, and keep it short: “The cat’s hiding.” Now Maya’s heard a word for what the cat’s doing." },
        { say: "Maya puts both hands over her eyes, and peeks out.", yours: { ask: "What do you say?", choices: [{ text: "“You’re hiding too!”", right: true, why: "Maya just joined in with the story. You noticed." }, { text: "“And what colour’s the cat?”", why: "It’s a fair question for another day. Right now Maya’s being a cat." }, { text: "“Hands down so you can see.”", why: "Hands over the eyes is how you hide." }] } },
        { say: "A bit later Maya pushes the book away and slides off your lap.", yours: { ask: "You never got past page two. What do you do?", choices: [{ text: "Close the book", right: true, why: "You had a good time with one page. That’s reading." }, { text: "Finish the page first", why: "Nobody’s keeping count of pages." }, { text: "Bring Maya back for the ending", why: "Better that books stay a thing Maya comes to." }] } },
      ] },
      { kind: "trap", feed: {}, think: "Reading to a child means reading the words, from the first page to the last.", really: "Looking at one page and talking about it is reading too.", why: "What they’re pointing at is what they’re ready to hear about. The words will wait." },
    ] },
    { id: "try", title: "One more", blocks: [
      { kind: "check", id: "grandma", ask: "There’s a bus in the picture. Sam says, “Grandma bus!” The story’s about a dog. What’s the best thing to say?", choices: [
        { text: "“Grandma came on a bus like that!”", right: true, why: "Sam’s joined the book to real life. That’s worth more than the next line." },
        { text: "“This one’s about a dog, remember?”", why: "It can be about both for a minute." },
        { text: "“That’s right.” And on to the next page", why: "It’s friendly, and it shuts the door on a good story about Grandma." },
      ] },
    ] },
  ],
  keeps: [{ id: "follow", idea: "Follow their finger. You don’t have to finish the book.", ask: "A child keeps going back to the page with the moon. What do you do?", choices: [{ text: "Look at the moon again", right: true, why: "They’ve found the best page. Say something about it and wait." }, { text: "Hold the page down so they can’t turn back", why: "It’s their book too." }, { text: "Pick a book with no moon in it", why: "They’d miss it." }] }],
};

export const howMuchHelp: ShortLesson = {
  id: "ecd-support-play", subject, title: "Watch, hint, or do the whole thing?", promise: "give just enough help", minutes: 2, picture: "blue-cushion", sources: [play],
  sections: [
    { id: "teddy", title: "Where’s Teddy?", blocks: [
      { kind: "check", id: "hint", ask: "You’ve hidden a teddy behind the blue cushion. After a while the child says, “Give me a clue!” What do you do?", choices: [
        { text: "“I can see something blue near it.”", right: true, why: "They asked for a clue, and that’s one. The finding’s still theirs." },
        { text: "Lift the cushion and show them", why: "That answers a different question. The fun part’s over, and you’re the one who had it." },
        { text: "“Keep looking, you can do it!”", why: "They’ve just told you what they need. Cheering isn’t a clue." },
      ] },
    ] },
    { id: "enough", title: "A bit, then a bit more", blocks: [
      { kind: "walk", id: "ladder", feed: { title: "Four sizes of help", lead: "A child’s looking for a teddy, and getting stuck." }, title: "Start small", figure: { kind: "cells", label: "Four sizes of help, smallest first", frames: [0, 1, 2, 3].map((now) => ({ cells: ["Watch", "Hint", "Point", "Show"].map((text, i) => ({ id: text, text, mark: i === now ? "now" as const : i < now ? "keep" as const : "plain" as const })) })) }, steps: [
        { title: "Watch", text: "If they’re happy looking, you’re helping by being there." },
        { title: "Hint", text: "“It’s something blue.” They still have to think." },
        { title: "Point", text: "“Try over by the sofa.” Less to work out, but they still find it." },
        { title: "Show", text: "Sometimes they’re tired and just want Teddy. That’s fine too. Do it together." },
      ] },
    ] },
    { id: "try", title: "Read the signs", blocks: [
      { kind: "sort", id: "signs", ask: "What’s each of these asking you for?", bins: ["Hold back", "Give a hint", "Stop the game"], items: [
        { text: "“I do it myself!”", bin: 0, why: "It’s about as clear as it gets. Stay close." },
        { text: "Looks under everything, humming", bin: 0, why: "They’re happily busy." },
        { text: "Stops, frowns and looks at you", bin: 1, why: "They’re stuck, and they’d still like to find it." },
        { text: "Wanders off to the blocks", bin: 2, why: "The game’s finished. Teddy can come out by himself." },
      ] },
    ] },
  ],
  keeps: [{ id: "enough", idea: "Give the smallest help that gets them going again.", ask: "A child’s puzzle piece won’t fit, and they hold it out to you. What’s the smallest useful help?", choices: [{ text: "“Try turning it round.”", right: true, why: "It gets them moving, and the click when it fits is theirs." }, { text: "Put the piece in for them", why: "Save that for when they really want it done." }, { text: "Say nothing", why: "They held it out. That’s asking." }] }],
};

export const towerFalls: ShortLesson = {
  id: "ecd-support-big-feelings", subject, title: "The tower falls", promise: "help with a big feeling and still stop the throw", minutes: 2, picture: "fallen-tower", sources: [calm],
  sections: [
    { id: "crash", title: "Crash", blocks: [
      { kind: "check", id: "first", ask: "A toddler’s tower falls over. They scream, and pick up a block to throw. What comes first?", choices: [
        { text: "Hold the block, stay close, and say “It fell. You’re so cross.”", right: true, why: "Nobody gets hurt, and they know you’ve seen it." },
        { text: "Explain how to build a wider base", why: "It’s good advice, and nobody can hear it while they’re screaming. Save it." },
        { text: "Let them throw it, since they’re upset", why: "Being cross is fine. Hitting somebody with a block isn’t." },
      ] },
    ] },
    { id: "order", title: "Safe, close, later", blocks: [
      { kind: "walk", id: "three", feed: { title: "What to do when a toddler loses it", lead: "The tower’s down, and there’s a block about to fly." }, title: "Three things, roughly in this order", figure: { kind: "timeline", label: "Safe, close, later", events: [
        { when: "Safe", title: "“I won’t let you throw that.”", body: "Calm hands, few words." }, { when: "Close", title: "“It fell. You’re so cross.”", body: "Stay near. Offer a cuddle, and don’t insist." }, { when: "Later", title: "“Shall we build another one?”", body: "Once they can listen." },
      ], frames: [{ at: 0 }, { at: 1 }, { at: 2 }] }, steps: [
        { title: "Safe", text: "Stop anybody getting hurt. You can hold a block gently and still mean it." },
        { title: "Close", text: "Say what happened and how it feels, in a few words. Little children can’t always calm down alone. They borrow it from you." },
        { title: "Later", text: "Talk about building when they’re ready. It might take two minutes, or it might be after lunch." },
      ] },
      { kind: "trap", think: "If I’m kind about the feeling, I’m saying the throwing’s all right.", really: "You can say yes to the feeling and no to the throw.", why: "“You’re really cross, and I won’t let you throw that.” They’re two different things, and children can hear both." },
    ] },
    { id: "try", title: "Try it", blocks: [
      { kind: "order", id: "crayon", ask: "Drawing time’s over. A child cries, and lifts a crayon to throw at their brother. Put what you’d do in order.", items: ["Put your hand over the crayon", "“You wanted to keep drawing.”", "Sit with them while they cry", "“Shall we put it on the fridge?”"], why: "Make it safe, let them know you’ve understood, stay, and leave the plans for when the crying’s done." },
    ] },
  ],
  keeps: [{ id: "both", idea: "Yes to the feeling, no to the throw. Talk about it later.", ask: "A child’s furious that it’s time to leave the park, and starts kicking you. What do you say?", choices: [{ text: "“You want to stay. I won’t let you kick me.”", right: true, why: "It’s both halves in one breath." }, { text: "“If you don’t stop, we’re never coming back.”", why: "You will be back, and they’re too upset to weigh it up." }, { text: "“You’re not cross, you’re tired.”", why: "They may be tired. They’re definitely cross." }] }],
};

export const askEarly: ShortLesson = {
  id: "ecd-notice-and-seek-support", subject, title: "Worried? Ask now", promise: "tell when a worry about a child is ready to share", minutes: 2, picture: "notes-and-phone", sources: [screening, milestones, development],
  sections: [
    { id: "wave", title: "The wave that stopped", blocks: [
      { kind: "check", id: "mara", ask: "Mara’s child used to wave goodbye, and has stopped. Mara’s worried, and has a notebook with a few lines in it. What’s the best next step?", choices: [
        { text: "Ring the GP or a child health nurse now", right: true, why: "Losing something a child could already do is a good reason to call. A worry doesn’t need to be proved first." },
        { text: "Keep notes for another month, to be sure", why: "Notes are useful, and you can take them while you wait for the appointment." },
        { text: "Find a checklist online and see what’s wrong", why: "A checklist can help you describe a worry. It can’t tell you what’s behind it." },
      ] },
    ] },
    { id: "two", title: "Two different jobs", blocks: [
      { kind: "figure", id: "versus", figure: { kind: "compare", label: "What you do at home next to a formal screening", sides: [
        { title: "You, at home", points: ["You notice everyday things", "You see your child on good days and bad ones", "You can say what’s changed", "You can’t tell what’s causing it, and nobody expects you to"] },
        { title: "A formal screening", points: ["Somebody trained does it", "It uses questions that have been tested on many children", "It helps decide if a closer look’s needed", "It isn’t a diagnosis either"] },
      ], frames: [{ points: 4 }] }, caption: "You don’t have to do the second one to ask for it." },
      { kind: "trap", feed: {}, think: "I should be sure before I bother the doctor.", really: "Being worried is enough.", why: "If it’s nothing, you’ll know. If it’s something, you’ll have started sooner." },
    ] },
    { id: "try", title: "Make the call", blocks: [
      { kind: "order", id: "call", ask: "Mara rings the clinic. Put what Mara says in an order that would make it easy to help.", items: ["“I’m worried about how my child’s developing.”", "“They used to wave goodbye, and they’ve stopped.”", "“Can we come in and talk about it?”"], why: "What it’s about, what you’ve seen, what you’d like. If it comes out in another order, that’s fine too." },
      { kind: "say", text: ["This is general information. It can’t tell you about your own child. A GP or a child and family health nurse can."] },
    ] },
  ],
  keeps: [{ id: "now", idea: "If you’re worried, ask now. You don’t need notes, a checklist or proof.", ask: "Tali’s child has stopped using a few words they used to say. Tali hasn’t written anything down. What now?", choices: [{ text: "Ring and say so", right: true, why: "“They used to say these words, and they’ve stopped” is all anybody needs to hear." }, { text: "Start a diary, then ring next month", why: "You can start the diary after you’ve rung." }, { text: "Wait for the next birthday check-up", why: "There’s no need to wait for a date on the calendar." }] }],
};
