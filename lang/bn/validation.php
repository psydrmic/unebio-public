<?php

return [

    /*
    |--------------------------------------------------------------------------
    | Langue des messages de validation
    |--------------------------------------------------------------------------
    |
    | Les lignes suivantes contiennent les messages d'erreur par défaut
    | utilisés par la classe de validation. Certaines règles ont plusieurs
    | versions, comme les règles de taille. N'hésite pas à ajuster chacun
    | de ces messages ici.
    |
    */

    'accepted' => ':attribute অবশ্যই গ্রহণ করতে হবে।',
    'accepted_if' => ':other :value হলে :attribute অবশ্যই গ্রহণ করতে হবে।',
    'active_url' => ':attribute একটি সঠিক URL নয়।',
    'after' => ':attribute অবশ্যই :date-এর পরের একটি তারিখ হতে হবে।',
    'after_or_equal' => ':attribute অবশ্যই :date-এর পরে বা সমান একটি তারিখ হতে হবে।',
    'alpha' => ':attribute-এ শুধুমাত্র অক্ষর থাকতে পারবে।',
    'alpha_dash' => ':attribute-এ শুধুমাত্র অক্ষর, সংখ্যা, হাইফেন এবং আন্ডারস্কোর থাকতে পারবে।',
    'alpha_num' => ':attribute-এ শুধুমাত্র অক্ষর এবং সংখ্যা থাকতে পারবে।',
    'array' => ':attribute অবশ্যই একটি অ্যারে হতে হবে।',
    'ascii' => ':attribute-এ শুধুমাত্র একক-বাইট অক্ষর এবং চিহ্ন থাকতে পারবে।',
    'before' => ':attribute অবশ্যই :date-এর আগের একটি তারিখ হতে হবে।',
    'before_or_equal' => ':attribute অবশ্যই :date-এর আগে বা সমান একটি তারিখ হতে হবে।',
    'between' => [
        'array' => ':attribute-এ :min থেকে :max টি আইটেম থাকতে হবে।',
        'file' => ':attribute অবশ্যই :min এবং :max কিলোবাইটের মধ্যে হতে হবে।',
        'numeric' => ':attribute অবশ্যই :min এবং :max-এর মধ্যে হতে হবে।',
        'string' => ':attribute-এ :min থেকে :max অক্ষর থাকতে হবে।',
    ],
    'boolean' => ':attribute অবশ্যই সত্য বা মিথ্যা হতে হবে।',
    'confirmed' => ':attribute নিশ্চিতকরণ মিলছে না।',
    'current_password' => 'পাসওয়ার্ডটি সঠিক নয়।',
    'date' => ':attribute একটি সঠিক তারিখ নয়।',
    'date_equals' => ':attribute অবশ্যই :date-এর সমান একটি তারিখ হতে হবে।',
    'date_format' => ':attribute :format ফরম্যাটের সাথে মেলে না।',
    'decimal' => ':attribute-এ অবশ্যই :decimal দশমিক ঘর থাকতে হবে।',
    'declined' => ':attribute অবশ্যই প্রত্যাখ্যান করতে হবে।',
    'declined_if' => ':other :value হলে :attribute অবশ্যই প্রত্যাখ্যান করতে হবে।',
    'different' => ':attribute এবং :other অবশ্যই ভিন্ন হতে হবে।',
    'digits' => ':attribute-এ অবশ্যই :digits সংখ্যা থাকতে হবে।',
    'digits_between' => ':attribute-এ :min থেকে :max সংখ্যা থাকতে হবে।',
    'dimensions' => ':attribute-এর ছবির মাপ সঠিক নয়।',
    'distinct' => ':attribute-এ একটি পুনরাবৃত্ত মান আছে।',
    'doesnt_end_with' => ':attribute নিম্নলিখিত মানগুলোর কোনোটি দিয়ে শেষ হতে পারবে না: :values।',
    'doesnt_start_with' => ':attribute নিম্নলিখিত মানগুলোর কোনোটি দিয়ে শুরু হতে পারবে না: :values।',
    'email' => ':attribute অবশ্যই একটি সঠিক ইমেইল ঠিকানা হতে হবে।',
    'ends_with' => ':attribute অবশ্যই নিম্নলিখিত মানগুলোর একটি দিয়ে শেষ হতে হবে: :values।',
    'enum' => ':attribute-এর জন্য নির্বাচিত মানটি সঠিক নয়।',
    'exists' => ':attribute-এর জন্য নির্বাচিত মানটি সঠিক নয়।',
    'extensions' => ':attribute-এ নিম্নলিখিত এক্সটেনশনগুলোর একটি থাকতে হবে: :values।',
    'file' => ':attribute অবশ্যই একটি ফাইল হতে হবে।',
    'filled' => ':attribute-এ একটি মান থাকতে হবে।',
    'gt' => [
        'array' => ':attribute-এ :value-এর বেশি আইটেম থাকতে হবে।',
        'file' => ':attribute অবশ্যই :value কিলোবাইটের চেয়ে বড় হতে হবে।',
        'numeric' => ':attribute অবশ্যই :value-এর চেয়ে বড় হতে হবে।',
        'string' => ':attribute-এ :value-এর বেশি অক্ষর থাকতে হবে।',
    ],
    'gte' => [
        'array' => ':attribute-এ :value বা তার বেশি আইটেম থাকতে হবে।',
        'file' => ':attribute অবশ্যই :value কিলোবাইটের চেয়ে বড় বা সমান হতে হবে।',
        'numeric' => ':attribute অবশ্যই :value-এর চেয়ে বড় বা সমান হতে হবে।',
        'string' => ':attribute-এ অন্তত :value অক্ষর থাকতে হবে।',
    ],
    'hex_color' => ':attribute অবশ্যই একটি সঠিক হেক্স রং হতে হবে।',
    'image' => ':attribute অবশ্যই একটি ছবি হতে হবে।',
    'in' => ':attribute-এর জন্য নির্বাচিত মানটি সঠিক নয়।',
    'in_array' => ':attribute :other-এ বিদ্যমান নেই।',
    'integer' => ':attribute অবশ্যই একটি পূর্ণসংখ্যা হতে হবে।',
    'ip' => ':attribute অবশ্যই একটি সঠিক আইপি ঠিকানা হতে হবে।',
    'ipv4' => ':attribute অবশ্যই একটি সঠিক IPv4 ঠিকানা হতে হবে।',
    'ipv6' => ':attribute অবশ্যই একটি সঠিক IPv6 ঠিকানা হতে হবে।',
    'json' => ':attribute অবশ্যই একটি সঠিক JSON স্ট্রিং হতে হবে।',
    'lowercase' => ':attribute অবশ্যই ছোট হাতের অক্ষরে হতে হবে।',
    'lt' => [
        'array' => ':attribute-এ :value-এর কম আইটেম থাকতে হবে।',
        'file' => ':attribute অবশ্যই :value কিলোবাইটের চেয়ে ছোট হতে হবে।',
        'numeric' => ':attribute অবশ্যই :value-এর চেয়ে ছোট হতে হবে।',
        'string' => ':attribute-এ :value-এর কম অক্ষর থাকতে হবে।',
    ],
    'lte' => [
        'array' => ':attribute-এ :value-এর বেশি আইটেম থাকতে পারবে না।',
        'file' => ':attribute অবশ্যই :value কিলোবাইটের চেয়ে ছোট বা সমান হতে হবে।',
        'numeric' => ':attribute অবশ্যই :value-এর চেয়ে ছোট বা সমান হতে হবে।',
        'string' => ':attribute-এ :value-এর বেশি অক্ষর থাকতে পারবে না।',
    ],
    'mac_address' => ':attribute অবশ্যই একটি সঠিক MAC ঠিকানা হতে হবে।',
    'max' => [
        'array' => ':attribute-এ :max-এর বেশি আইটেম থাকতে পারবে না।',
        'file' => ':attribute :max কিলোবাইটের চেয়ে বড় হতে পারবে না।',
        'numeric' => ':attribute :max-এর চেয়ে বড় হতে পারবে না।',
        'string' => ':attribute-এ :max-এর বেশি অক্ষর থাকতে পারবে না।',
    ],
    'max_digits' => ':attribute-এ :max-এর বেশি সংখ্যা থাকতে পারবে না।',
    'mimes' => ':attribute অবশ্যই এই ধরনের একটি ফাইল হতে হবে: :values।',
    'mimetypes' => ':attribute অবশ্যই এই ধরনের একটি ফাইল হতে হবে: :values।',
    'min' => [
        'array' => ':attribute-এ অন্তত :min আইটেম থাকতে হবে।',
        'file' => ':attribute অন্তত :min কিলোবাইটের হতে হবে।',
        'numeric' => ':attribute অন্তত :min হতে হবে।',
        'string' => ':attribute-এ অন্তত :min অক্ষর থাকতে হবে।',
    ],
    'min_digits' => ':attribute-এ অন্তত :min সংখ্যা থাকতে হবে।',
    'missing' => ':attribute অনুপস্থিত থাকতে হবে।',
    'missing_if' => ':other :value হলে :attribute অনুপস্থিত থাকতে হবে।',
    'missing_unless' => ':other :value না হলে :attribute অনুপস্থিত থাকতে হবে।',
    'missing_with' => ':values উপস্থিত থাকলে :attribute অনুপস্থিত থাকতে হবে।',
    'missing_with_all' => 'সব :values উপস্থিত থাকলে :attribute অনুপস্থিত থাকতে হবে।',
    'multiple_of' => ':attribute অবশ্যই :value-এর গুণিতক হতে হবে।',
    'not_in' => ':attribute-এর জন্য নির্বাচিত মানটি সঠিক নয়।',
    'not_regex' => ':attribute-এর ফরম্যাট সঠিক নয়।',
    'numeric' => ':attribute অবশ্যই একটি সংখ্যা হতে হবে।',
    'password' => [
        'letters' => ':attribute-এ অন্তত একটি অক্ষর থাকতে হবে।',
        'mixed' => ':attribute-এ অন্তত একটি বড় হাতের এবং একটি ছোট হাতের অক্ষর থাকতে হবে।',
        'numbers' => ':attribute-এ অন্তত একটি সংখ্যা থাকতে হবে।',
        'symbols' => ':attribute-এ অন্তত একটি চিহ্ন থাকতে হবে।',
        'uncompromised' => 'দেওয়া :attribute একটি পরিচিত ডেটা ফাঁসে পাওয়া গেছে। অন্য একটি :attribute বেছে নাও।',
    ],
    'present' => ':attribute উপস্থিত থাকতে হবে।',
    'present_if' => ':other :value হলে :attribute উপস্থিত থাকতে হবে।',
    'present_unless' => ':other :value না হলে :attribute উপস্থিত থাকতে হবে।',
    'present_with' => ':values উপস্থিত থাকলে :attribute উপস্থিত থাকতে হবে।',
    'present_with_all' => 'সব :values উপস্থিত থাকলে :attribute উপস্থিত থাকতে হবে।',
    'prohibited' => ':attribute নিষিদ্ধ।',
    'prohibited_if' => ':other :value হলে :attribute নিষিদ্ধ।',
    'prohibited_unless' => ':other :values-এর মধ্যে না থাকলে :attribute নিষিদ্ধ।',
    'prohibits' => ':attribute :other-এর উপস্থিতি নিষিদ্ধ করে।',
    'regex' => ':attribute-এর ফরম্যাট সঠিক নয়।',
    'required' => ':attribute আবশ্যক।',
    'required_array_keys' => ':attribute-এ এগুলোর জন্য এন্ট্রি থাকতে হবে: :values।',
    'required_if' => ':other :value হলে :attribute আবশ্যক।',
    'required_if_accepted' => ':other গ্রহণ করা হলে :attribute আবশ্যক।',
    'required_unless' => ':other :values-এর মধ্যে না থাকলে :attribute আবশ্যক।',
    'required_with' => ':values উপস্থিত থাকলে :attribute আবশ্যক।',
    'required_with_all' => 'সব :values উপস্থিত থাকলে :attribute আবশ্যক।',
    'required_without' => ':values উপস্থিত না থাকলে :attribute আবশ্যক।',
    'required_without_all' => ':values-এর কোনোটি উপস্থিত না থাকলে :attribute আবশ্যক।',
    'same' => ':attribute এবং :other অবশ্যই একই হতে হবে।',
    'size' => [
        'array' => ':attribute-এ অবশ্যই :size আইটেম থাকতে হবে।',
        'file' => ':attribute অবশ্যই :size কিলোবাইটের হতে হবে।',
        'numeric' => ':attribute অবশ্যই :size হতে হবে।',
        'string' => ':attribute-এ অবশ্যই :size অক্ষর থাকতে হবে।',
    ],
    'starts_with' => ':attribute অবশ্যই নিম্নলিখিত মানগুলোর একটি দিয়ে শুরু হতে হবে: :values।',
    'string' => ':attribute অবশ্যই একটি স্ট্রিং হতে হবে।',
    'timezone' => ':attribute অবশ্যই একটি সঠিক টাইমজোন হতে হবে।',
    'unique' => ':attribute ইতিমধ্যে ব্যবহৃত হয়ে গেছে।',
    'uploaded' => ':attribute আপলোড ব্যর্থ হয়েছে।',
    'uppercase' => ':attribute অবশ্যই বড় হাতের অক্ষরে হতে হবে।',
    'url' => ':attribute অবশ্যই একটি সঠিক URL হতে হবে।',
    'ulid' => ':attribute অবশ্যই একটি সঠিক ULID হতে হবে।',
    'uuid' => ':attribute অবশ্যই একটি সঠিক UUID হতে হবে।',

    /*
    |--------------------------------------------------------------------------
    | Messages de validation personnalisés
    |--------------------------------------------------------------------------
    */

    'custom' => [
        // 'attribute-name' => [
        //     'rule-name' => 'message personnalisé',
        // ],
    ],

    /*
    |--------------------------------------------------------------------------
    | Noms des attributs, en français
    |--------------------------------------------------------------------------
    */

    'attributes' => [
        'name' => 'নাম',
        'username' => 'ব্যবহারকারীর নাম',
        'email' => 'ইমেইল',
        'password' => 'পাসওয়ার্ড',
        'password_confirmation' => 'পাসওয়ার্ড নিশ্চিতকরণ',
        'city' => 'শহর',
        'content' => 'বিষয়বস্তু',
        'bio' => 'বায়ো',
        'title' => 'শিরোনাম',
        'category' => 'বিভাগ',
        'description' => 'বিবরণ',
        'image' => 'ছবি',
        'phone' => 'ফোন',
    ],

];
