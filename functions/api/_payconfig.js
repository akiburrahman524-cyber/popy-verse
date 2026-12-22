// Payment details shown to students on the purchase page.
// Every value here is meant to be filled or corrected without touching code.
// A value left as "SET-ME" is shown to the student as "not provided yet", never as a blank.
//
// This is a manual route on purpose: a student sends money from their own bKash app to a
// personal bKash number, puts the order number in the reference field, and an admin marks
// the order paid by hand. There is no gateway, no merchant branding and no automatic
// confirmation, and the page says so.
export default {
  manual: true,
  channel: 'bkash',
  amount_bdt: 15000,
  number: '+880 1886-101708',     // confirmed by the owner; international form, as printed in the videos and on the Facebook page
  account_name: 'Tahmina Hasan Popy', // the name the bKash account is registered to, exactly as the owner gave it
  institution_name: 'SET-ME',    // the name students should see they are paying
  institution_address: 'SET-ME', // the address students should see
  support: 'SET-ME',             // a number students can call if a payment is not confirmed
  text: {
    bn: {
      title: 'টাকা পাঠানোর নিয়ম',
      lead: 'এটি একটি ব্যক্তিগত বিকাশ নম্বর। টাকা সরাসরি একজন মানুষের কাছে যাবে, আর তিনি দেখে কোর্সটি খুলে দেবেন। এখানে কোনো স্বয়ংক্রিয় পেমেন্ট গেটওয়ে নেই, তাই টাকা পাঠানোর সাথে সাথে কোর্স খোলে না।',
      labels: {
        amount: 'পরিমাণ',
        number: 'বিকাশ নম্বর',
        order: 'অর্ডার নম্বর',
        account: 'অ্যাকাউন্টের নাম',
        institution: 'প্রতিষ্ঠানের নাম',
        address: 'ঠিকানা',
        support: 'সাহায্য'
      },
      notset: 'এখনো দেওয়া হয়নি',
      noorder: 'অর্ডার নম্বর এখনো তৈরি হয়নি। নিচের বোতামে চাপলে তৈরি হবে।',
      steps: [
        'বিকাশ অ্যাপ খুলুন এবং “সেন্ড মানি” চাপুন।',
        'নম্বর দিন: {number}',
        'ঠিক {amount} পাঠান। কম বা বেশি পাঠালে কোর্স খুলতে দেরি হবে।',
        '“রেফারেন্স” ঘরে অর্ডার নম্বরটি লিখুন: {order}',
        'টাকা পাঠানোর পর অপেক্ষা করুন। আমরা হাতে মিলিয়ে দেখে কোর্স খুলে দেব, সাথে সাথে নয়।'
      ],
      after: 'সাধারণত একই দিনে খুলে দেওয়া হয়। ২৪ ঘণ্টা পার হলেও না খুললে {support} নম্বরে জানান।',
      copy: 'নম্বর কপি করুন',
      copied: 'কপি হয়েছে'
    },
    en: {
      title: 'How to send the money',
      lead: 'This is a personal bKash number. The money goes straight to a person, and that person opens the course by hand once it arrives. There is no automatic payment gateway here, so the course does not unlock the moment you pay.',
      labels: {
        amount: 'Amount',
        number: 'bKash number',
        order: 'Order number',
        account: 'Account name',
        institution: 'Institution',
        address: 'Address',
        support: 'Help'
      },
      notset: 'Not provided yet',
      noorder: 'No order number yet. Press the button below to create one.',
      steps: [
        'Open the bKash app and tap “Send Money”.',
        'Enter the number: {number}',
        'Send exactly {amount}. A different amount slows the confirmation down.',
        'Put the order number in the “Reference” field: {order}',
        'Then wait. A person checks the payment and opens the course by hand; it is not instant.'
      ],
      after: 'This is usually done the same day. If it has not happened after 24 hours, call {support}.',
      copy: 'Copy number',
      copied: 'Copied'
    }
  }
};
