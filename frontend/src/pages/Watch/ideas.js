// Seasonal ideas for "Fill empty nights" and the Ideas list. Streaming lineups change,
// so these are a starting point. Edit freely.
// Each pick: [name, kind ('movie' | 'show'), service, note]

export const SERVICES = {
    apple: 'Apple TV',
    disney: 'Disney+',
    netflix: 'Netflix',
    peacock: 'Peacock',
    paramount: 'Paramount+',
    hulu: 'Hulu',
    hbo: 'HBO Max',
    other: 'Other',
};

// Date ranges are [month, day], inclusive. A month can touch more than one season.
export const SEASONS = [
    {
        key: 'valentines',
        label: 'Valentine’s',
        from: [2, 1],
        to: [2, 14],
        blurb: 'Rom-coms leading up to Valentine’s Day, then back to the regular rotation.',
        picks: [
            ['The Proposal', 'movie', 'disney', ''],
            ['10 Things I Hate About You', 'movie', 'disney', ''],
            ['Pride & Prejudice', 'movie', 'peacock', 'The 2005 one.'],
            ['Notting Hill', 'movie', 'peacock', ''],
            ['Set It Up', 'movie', 'netflix', ''],
            ['Crazy Rich Asians', 'movie', 'hbo', ''],
            ['Palm Springs', 'movie', 'hulu', 'Time-loop rom-com. Really fun.'],
            ['Love Is Blind', 'show', 'netflix', ''],
            ['Bridgerton', 'show', 'netflix', ''],
        ],
    },
    {
        key: 'halloween',
        label: 'Halloween',
        from: [10, 1],
        to: [10, 31],
        blurb: 'Halloween all month. The fun kind, not the scary kind.',
        picks: [
            ['Hocus Pocus', 'movie', 'disney', ''],
            ['It’s the Great Pumpkin, Charlie Brown', 'movie', 'apple', 'About 25 minutes.'],
            ['Coco', 'movie', 'disney', ''],
            ['Halloweentown', 'movie', 'disney', ''],
            ['Beetlejuice', 'movie', 'hbo', 'Spooky-silly, not scary.'],
            ['Practical Magic', 'movie', 'hbo', ''],
            ['Beetlejuice Beetlejuice', 'movie', 'hbo', ''],
            ['Monsters, Inc.', 'movie', 'disney', ''],
            ['Hocus Pocus 2', 'movie', 'disney', ''],
            ['The Nightmare Before Christmas', 'movie', 'disney', 'Counts for Halloween and Christmas.'],
            ['Wednesday', 'show', 'netflix', 'Spooky look, but more fun than scary.'],
            ['Ghosts', 'show', 'paramount', 'A warm sitcom. Not scary at all.'],
        ],
    },
    {
        key: 'fall',
        label: 'Fall',
        from: [11, 1],
        to: [11, 30],
        blurb: 'Cozy fall picks with a Thanksgiving classic or two.',
        picks: [
            ['Gilmore Girls', 'show', 'netflix', 'The coziest fall show there is.'],
            ['A Charlie Brown Thanksgiving', 'movie', 'apple', 'About 25 minutes.'],
            ['Only Murders in the Building', 'show', 'hulu', 'Cozy whodunit.'],
            ['Friends: The One with All the Thanksgivings', 'show', 'hbo', 'Season 5, episode 8.'],
            ['Planes, Trains and Automobiles', 'movie', 'paramount', 'Thanksgiving week.'],
            ['The Great British Baking Show', 'show', 'netflix', ''],
            ['Parks and Recreation', 'show', 'peacock', ''],
        ],
    },
    {
        key: 'christmas',
        label: 'Christmas',
        from: [12, 1],
        to: [12, 25],
        blurb: 'Christmas movies through the 25th, then back to the regular rotation.',
        picks: [
            ['A Charlie Brown Christmas', 'movie', 'apple', 'Only 25 minutes, so it works on a weeknight.'],
            ['Home Alone', 'movie', 'disney', ''],
            ['Elf', 'movie', 'hbo', ''],
            ['National Lampoon’s Christmas Vacation', 'movie', 'hbo', ''],
            ['A Christmas Story', 'movie', 'hbo', ''],
            ['The Polar Express', 'movie', 'hbo', ''],
            ['Happiest Season', 'movie', 'hulu', 'Holiday rom-com with Kristen Stewart.'],
            ['The Santa Clause', 'movie', 'disney', ''],
            ['Klaus', 'movie', 'netflix', 'Animated origin story for Santa.'],
            ['Spirited', 'movie', 'apple', 'Musical take on A Christmas Carol.'],
            ['The Muppet Christmas Carol', 'movie', 'disney', ''],
            ['Rudolph the Red-Nosed Reindeer', 'movie', 'paramount', 'The 1964 stop-motion one.'],
            ['Frosty the Snowman', 'movie', 'paramount', ''],
            ['The Office: Christmas Party', 'show', 'peacock', 'Season 2, episode 10.'],
            ['The Office: A Benihana Christmas', 'show', 'peacock', 'Season 3, episodes 10 and 11.'],
            ['Love Actually', 'movie', 'peacock', ''],
            ['How the Grinch Stole Christmas', 'movie', 'peacock', 'The Jim Carrey one.'],
            ['The Grinch', 'movie', 'peacock', 'The 2018 animated one.'],
            ['Home Alone 2: Lost in New York', 'movie', 'disney', ''],
            ['Miracle on 34th Street', 'movie', 'disney', 'The 1947 original.'],
            ['Noelle', 'movie', 'disney', ''],
            ['The Christmas Chronicles', 'movie', 'netflix', ''],
            ['The Christmas Chronicles 2', 'movie', 'netflix', ''],
            ['Jingle Jangle: A Christmas Journey', 'movie', 'netflix', ''],
            ['Single All the Way', 'movie', 'netflix', ''],
            ['The Santa Clause 2', 'movie', 'disney', ''],
            ['The Santa Clauses', 'show', 'disney', 'Series follow-up to the movies.'],
            ['Mickey’s Once Upon a Christmas', 'movie', 'disney', ''],
            ['The Santa Clause 3: The Escape Clause', 'movie', 'disney', ''],
            ['Mariah Carey’s Magical Christmas Special', 'movie', 'apple', ''],
            ['A Castle for Christmas', 'movie', 'netflix', ''],
            ['The Princess Switch', 'movie', 'netflix', ''],
            ['Wonka', 'movie', 'hbo', 'Not Christmas exactly, but it feels like it.'],
        ],
    },
];

// Used whenever no season applies, and once a season's picks run out
export const REGULAR = {
    label: 'Regular rotation',
    blurb: 'Regular rotation this month.',
    picks: [
        ['Silo', 'show', 'apple', 'Mystery with tension instead of horror. Good if you like From.'],
        ['Severance', 'show', 'apple', 'Eerie office mystery. Unsettling, never gory.'],
        ['Shrinking', 'show', 'apple', ''],
        ['Ted Lasso', 'show', 'apple', ''],
        ['Slow Horses', 'show', 'apple', 'Funny spy show.'],
        ['Only Murders in the Building', 'show', 'hulu', 'Cozy whodunit.'],
        ['Abbott Elementary', 'show', 'hulu', 'New episodes the day after they air on ABC.'],
        ['The Bear', 'show', 'hulu', 'Intense in a busy-kitchen way, not a scary way.'],
        ['Hacks', 'show', 'hbo', ''],
        ['The Pitt', 'show', 'hbo', 'Medical drama. Each season is one ER shift.'],
        ['The White Lotus', 'show', 'hbo', ''],
        ['Somebody Somewhere', 'show', 'hbo', 'Small, funny, warm. Short seasons.'],
        ['The Traitors', 'show', 'peacock', 'Reality competition crossed with a murder-mystery party game.'],
        ['Poker Face', 'show', 'peacock', 'Case-of-the-week detective show.'],
        ['The Office', 'show', 'peacock', ''],
        ['Nobody Wants This', 'show', 'netflix', ''],
        ['The Great British Baking Show', 'show', 'netflix', ''],
        ['Survivor', 'show', 'paramount', ''],
        ['Ghosts', 'show', 'paramount', ''],
        ['Percy Jackson and the Olympians', 'show', 'disney', ''],
        ['Wicked', 'movie', 'peacock', ''],
        ['Inside Out 2', 'movie', 'disney', ''],
        ['Top Gun: Maverick', 'movie', 'paramount', ''],
        ['Barbie', 'movie', 'hbo', ''],
        ['Dune', 'movie', 'hbo', 'Then Dune: Part Two.'],
        ['Shōgun', 'show', 'hulu', 'Big, gorgeous drama. Some violence.'],
        ['Glass Onion: A Knives Out Mystery', 'movie', 'netflix', ''],
        ['Wake Up Dead Man: A Knives Out Mystery', 'movie', 'netflix', ''],
    ],
};

const md = (month, day) => month * 100 + day;

export function seasonFor(date) {
    const today = md(date.getMonth() + 1, date.getDate());
    return SEASONS.find(s => today >= md(...s.from) && today <= md(...s.to)) || null;
}

// Seasons that touch any day of the given month (0-based month, like Date)
export function seasonsInMonth(year, month) {
    const found = [];
    const days = new Date(year, month + 1, 0).getDate();
    for (let d = 1; d <= days; d++) {
        const s = seasonFor(new Date(year, month, d));
        if (s && !found.includes(s)) found.push(s);
    }
    return found;
}
