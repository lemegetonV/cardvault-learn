import { interview, keyIdea, checkYourself, mixUp } from '../../src/components.mjs';
import { runPy, predict, doIt } from '../../src/blocks.mjs';

export default {
  minutes: 7,
  lede: 'The framework’s API clients are classes, and so are most frameworks you will meet at work. This short page teaches just enough about classes to read them: what one is, what __init__ and self do, and why a test framework uses them.',
  body: `
<h2>Why classes</h2>
<p>Every call to the Cards service needs the same two things: the service’s address and the customer’s token. With plain functions you would pass both into every function, every time. A <strong>class</strong> lets you hand them over once, and then every function in the class can use them.</p>

<h2>Try it small</h2>
<p>This pretend Cards client never calls the network. It only builds the request it would send, so you can see what the class keeps.</p>
${runPy({
  file: 'class_toy.py',
  output: `GET http://localhost:8002/v1/cards
POST http://localhost:8002/v1/cards/card-123/close
{'Authorization': 'Bearer token-for-alice'}
{'Authorization': 'Bearer token-for-bob'}`,
  task: '<p>Press <b>Change the code</b> and replace the last line with <code>print(bob.close_request("card-9"))</code>. Run it: <code>POST http://localhost:8002/v1/cards/card-9/close</code>. The same method works for bob, with bob’s own data.</p>',
})}

<h2>What each part does</h2>
<ul>
<li><code>class CardsClient:</code> defines the class: a blueprint. Nothing happens yet.</li>
<li><code>alice = CardsClient("token-for-alice")</code> makes an <strong>object</strong> from the blueprint, by calling the class like a function. <code>bob</code> is a second, separate object.</li>
<li><code>__init__</code> runs once, when an object is made. Here it stores the address and the token header <em>on that object</em>. The double underscores are part of the name; Python calls it for you.</li>
<li><code>self</code> is the object itself. <code>self.headers = …</code> stores a value on it, and <code>self.headers</code> reads it back later. That is why alice’s object keeps alice’s token and bob’s keeps bob’s.</li>
<li>Functions inside a class are called <strong>methods</strong>. Each one takes <code>self</code> first, but you never pass it yourself: <code>alice.close_request("card-123")</code> becomes <code>close_request(alice, "card-123")</code> behind the scenes.</li>
</ul>
${predict('In the toy, remove `self, ` from `def close_request(self, card_id):` so it reads `def close_request(card_id):`. What happens when you run it?', '<p>Python stops with <code>TypeError: CardsClient.close_request() takes 1 positional argument but 2 were given</code>. Python always passes the object in first, so the method received two values, the object and the card id, but only had room for one.</p>')}
${mixUp('<p>“<code>self</code> is a special keyword.” It is only a name, but every Python programmer uses it for the first parameter of a method, so always use it too. What is special is that Python fills it in for you.</p>')}
${keyIdea('<p>A class bundles data with the methods that use it. <code>__init__</code> stores the data on the new object through <code>self</code>, and every method reads it from there.</p>')}

${checkYourself([
  {
    q: 'After `alice = CardsClient("token-for-alice")`, what is `alice.base_url`?',
    options: ['`None`', '`"http://localhost:8002"`', 'An error: base_url is inside __init__', '`"token-for-alice"`'],
    answer: 1,
    why: '<p><code>__init__</code> ran when the object was made, and stored the address on it with <code>self.base_url = …</code>. Anything stored on <code>self</code> can be read from outside as <code>alice.base_url</code>.</p>',
  },
  {
    q: 'Why does the real suite make one client object per token, such as `CardsApi(alice_token)`?',
    options: ['Python needs one object per call', 'So every method sends that customer’s token without being told again', 'Objects are faster than functions', 'pytest asks for it'],
    answer: 1,
    why: '<p>The token is handed over once, stored on the object, and every method adds it to its request. Two customers simply means two objects.</p>',
  },
])}

${doIt({
  task: '<p>Add a method <code>get_card_request(self, card_id)</code> that returns <code>"GET http://localhost:8002/v1/cards/" + card_id</code>, using <code>self.base_url</code>. Print it for alice with <code>"card-7"</code>.</p>',
  hint: '<p>Copy <code>close_request</code>, change the name, the method and the end of the path.</p>',
  answer: '<p><code>def get_card_request(self, card_id):</code> with <code>return "GET " + self.base_url + "/v1/cards/" + card_id</code> under it. <code>print(alice.get_card_request("card-7"))</code> prints <code>GET http://localhost:8002/v1/cards/card-7</code>.</p>',
})}

${interview({
  say: `<p>“In my practice project each service has a small client class. Its __init__ takes the customer’s token and stores the base URL and auth header on self, so every method can use them without repeating them. A test makes one client per customer, such as CardsApi(token), and calls methods that read like actions, such as close(card_id).”</p>`,
  qa: [
    ['What is __init__?', '<p>The method Python runs when a new object is made. It sets up the object’s data, such as the base URL and headers of an API client.</p>'],
    ['What is self?', '<p>The object a method was called on. Python passes it in first, automatically, and the method reaches the object’s data through it.</p>'],
  ],
})}
`,
};
