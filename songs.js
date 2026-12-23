// Keep each id stable so bookmarks and saved progress survive reordering.
// A refrain (when present) is sung after every verse.
const sleighChorus = `Jingle bells, jingle bells
Jingle all the way!
Oh, what fun it is to ride
In a one-horse open sleigh!`;
const choirOpening = `I love those J-I-N-G-L-E bells
Those holiday J-I-N-G-L-E bells
Those happy J-I-N-G-L-E B-E, double-L-S`;

export const songs = [
  {
    id: "emmanuel",
    title: "O Come, O Come, Emmanuel",
    icon: "candle",
    verses: [
      `O come, O come, Emmanuel,
And ransom captive Israel,
That mourns in lonely exile here
Until the Son of God appear.`,
      `O come, Thou Wisdom from on high,
And order all things, far and nigh;
To us the path of knowledge show,
And cause us in her ways to go.`,
      `O come, O come, Thou Lord of might,
Who to Thy tribes on Sinai’s height
In ancient times didst give the law
In cloud and majesty and awe.`,
      `O come, Thou Rod of Jesse, free
Thine own from Satan’s tyranny;
From depths of hell Thy people save,
And give them victory o’er the grave.`,
      `O come, Thou Key of David, come,
And open wide our heavenly home;
Make safe the way that leads on high,
And close the path to misery.`,
      `O come, Thou Dayspring, come and cheer
Our spirits by Thine advent here;
Disperse the gloomy clouds of night,
And death’s dark shadows put to flight.`,
      `O come, Desire of nations, bind
All peoples in one heart and mind;
Bid envy, strife and quarrels cease;
Fill all the world with heaven’s peace.`,
    ],
    refrain: `Rejoice! Rejoice! Emmanuel
Shall come to thee, O Israel!`,
  },
  {
    id: "god-rest-ye",
    title: "God Rest Ye Merry, Gentlemen",
    icon: "wreath",
    verses: [
      `God rest ye merry, gentlemen,
Let nothing you dismay;
Remember Christ our Savior
Was born on Christmas Day,
To save us all from Satan’s power
When we were gone astray.`,
      `In Bethlehem, in Israel,
This blessed Babe was born,
And laid within a manger
Upon this blessed morn;
The which His mother Mary
Did nothing take in scorn.`,
      `From God our heavenly Father
A blessed angel came,
And unto certain shepherds
Brought tidings of the same,
How that in Bethlehem was born
The Son of God by name.`,
      `“Fear not,” then said the angel,
“Let nothing you affright;
This day is born a Savior
Of a pure Virgin bright,
To free all those who trust in Him
From Satan’s power and might.”`,
      `The shepherds at those tidings
Rejoiced much in mind,
And left their flocks a-feeding
In tempest, storm and wind,
And went to Bethlehem straightway
This blessed Babe to find.`,
      `But when to Bethlehem they came,
Whereat this Infant lay,
They found Him in a manger,
Where oxen feed on hay;
His mother Mary kneeling down
Unto the Lord did pray.`,
      `Now to the Lord sing praises,
All you within this place,
And with true love and brotherhood
Each other now embrace;
This holy tide of Christmas
Doth bring redeeming grace.`,
    ],
    refrain: `O tidings of comfort and joy,
Comfort and joy,
O tidings of comfort and joy!`,
  },
  {
    id: "joyful",
    title: "Joyful, Joyful, We Adore Thee",
    icon: "star",
    verses: [
      `Joyful, joyful, we adore Thee,
God of glory, Lord of love;
Hearts unfold like flowers before Thee,
Opening to the sun above.
Melt the clouds of sin and sadness;
Drive the dark of doubt away;
Giver of immortal gladness,
Fill us with the light of day!`,
      `All Thy works with joy surround Thee,
Earth and heaven reflect Thy rays,
Stars and angels sing around Thee,
Center of unbroken praise.
Field and forest, vale and mountain,
Flowery meadow, flashing sea,
Chanting bird and flowing fountain
Call us to rejoice in Thee.`,
      `Thou art giving and forgiving,
Ever blessing, ever blest,
Wellspring of the joy of living,
Ocean depth of happy rest!
Thou our Father, Christ our Brother,
All who live in love are Thine;
Teach us how to love each other,
Lift us to the joy divine.`,
      `Mortals, join the happy chorus,
Which the morning stars began;
Father love is reigning o’er us,
Brother love binds man to man.
Ever singing, march we onward,
Victors in the midst of strife;
Joyful music leads us sunward
In the triumph song of life.`,
    ],
  },
  {
    id: "angels",
    title: "Angels We Have Heard on High",
    icon: "angel",
    verses: [
      `Angels we have heard on high,
Sweetly singing o’er the plains,
And the mountains in reply
Echoing their joyous strains.`,
      `Shepherds, why this jubilee?
Why your joyous strains prolong?
What the gladsome tidings be
Which inspire your heavenly song?`,
      `Come to Bethlehem and see
Christ whose birth the angels sing;
Come, adore on bended knee,
Christ the Lord, the newborn King.`,
      `See Him in a manger laid,
Whom the choirs of angels praise;
Mary, Joseph, lend your aid,
While our hearts in love we raise.`,
    ],
    refrain: `Gloria in excelsis Deo!
Gloria in excelsis Deo!`,
  },
  {
    id: "faithful",
    title: "O Come, All Ye Faithful",
    icon: "church",
    verses: [
      `O come, all ye faithful,
Joyful and triumphant,
O come ye, O come ye to Bethlehem;
Come and behold Him,
Born the King of angels.`,
      `God of God,
Light of Light,
Lo, He abhors not the Virgin’s womb;
Very God,
Begotten, not created.`,
      `See how the shepherds,
Summoned to His cradle,
Leaving their flocks, draw nigh to gaze;
We too will thither
Bend our joyful footsteps.`,
      `Lo, star-led chieftains,
Magi, Christ adoring,
Offer Him frankincense and gold and myrrh;
We to the Christ Child
Bring our hearts’ oblations.`,
      `There shall we see Him,
His eternal Father’s
Everlasting brightness now veiled under flesh;
God shall we find there,
A Babe in infant clothing.`,
      `Child, for us sinners
Poor and in the manger,
We would embrace Thee with love and awe;
Who would not love Thee,
Loving us so dearly?`,
      `Sing, choirs of angels,
Sing in exultation,
Sing, all ye citizens of heaven above!
Glory to God,
All glory in the highest!`,
      `Yea, Lord, we greet Thee,
Born this happy morning,
Jesus, to Thee be all glory given;
Word of the Father,
Now in flesh appearing.`,
    ],
    refrain: `O come, let us adore Him,
O come, let us adore Him,
O come, let us adore Him,
Christ the Lord!`,
  },
  {
    id: "jingle-bells",
    title: "J-I-N-G-L-E Bells",
    artist: "Frank Sinatra",
    icon: "bells",
    sections: [
      {
        label: "Choir · Intro",
        text: choirOpening + "\nI love those J-I-N-G-L-E bells",
      },
      {
        label: "Chorus",
        chorus: true,
        text: sleighChorus + "\n" + sleighChorus,
      },
      {
        label: "Verse · Choir in parentheses",
        text: `Dashing through the snow (Rudolph)
In a one-horse open sleigh (Today)
O’er the fields we go (Rudolph)
Laughing all the way (Today)
Bells on bobtail ring,
Making our spirits bright,
What fun it is to ride and sing
A sleighing song tonight!`,
      },
      {
        label: "Short chorus",
        chorus: true,
        text: sleighChorus.replace("bells, jingle", "bells, jing-jingle"),
      },
      {
        label: "Choir · Ending",
        text:
          choirOpening +
          "\nI love those jingle bells, all the way!\n(Jingle all the way!)",
      },
    ],
  },
];
