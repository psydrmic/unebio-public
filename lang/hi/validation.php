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

    'accepted' => ':attribute फ़ील्ड को स्वीकार किया जाना चाहिए।',
    'accepted_if' => 'जब :other :value है, तो :attribute फ़ील्ड को स्वीकार किया जाना चाहिए।',
    'active_url' => ':attribute फ़ील्ड एक मान्य URL नहीं है।',
    'after' => ':attribute फ़ील्ड :date के बाद की तारीख़ होनी चाहिए।',
    'after_or_equal' => ':attribute फ़ील्ड :date के बाद या उसके बराबर तारीख़ होनी चाहिए।',
    'alpha' => ':attribute फ़ील्ड में केवल अक्षर होने चाहिए।',
    'alpha_dash' => ':attribute फ़ील्ड में केवल अक्षर, संख्याएं, डैश और अंडरस्कोर होने चाहिए।',
    'alpha_num' => ':attribute फ़ील्ड में केवल अक्षर और संख्याएं होनी चाहिए।',
    'array' => ':attribute फ़ील्ड एक सरणी होनी चाहिए।',
    'ascii' => ':attribute फ़ील्ड में केवल एकल-बाइट अल्फ़ान्यूमेरिक वर्ण और प्रतीक होने चाहिए।',
    'before' => ':attribute फ़ील्ड :date से पहले की तारीख़ होनी चाहिए।',
    'before_or_equal' => ':attribute फ़ील्ड :date से पहले या उसके बराबर तारीख़ होनी चाहिए।',
    'between' => [
        'array' => ':attribute फ़ील्ड में :min और :max के बीच आइटम होने चाहिए।',
        'file' => ':attribute फ़ील्ड :min और :max किलोबाइट के बीच होनी चाहिए।',
        'numeric' => ':attribute फ़ील्ड :min और :max के बीच होनी चाहिए।',
        'string' => ':attribute फ़ील्ड में :min और :max के बीच वर्ण होने चाहिए।',
    ],
    'boolean' => ':attribute फ़ील्ड सही या गलत होनी चाहिए।',
    'confirmed' => ':attribute पुष्टिकरण मेल नहीं खाता।',
    'current_password' => 'पासवर्ड गलत है।',
    'date' => ':attribute फ़ील्ड एक मान्य तारीख़ नहीं है।',
    'date_equals' => ':attribute फ़ील्ड :date के बराबर तारीख़ होनी चाहिए।',
    'date_format' => ':attribute फ़ील्ड प्रारूप :format से मेल नहीं खाती।',
    'decimal' => ':attribute फ़ील्ड में :decimal दशमलव स्थान होने चाहिए।',
    'declined' => ':attribute फ़ील्ड को अस्वीकार किया जाना चाहिए।',
    'declined_if' => 'जब :other :value है, तो :attribute फ़ील्ड को अस्वीकार किया जाना चाहिए।',
    'different' => ':attribute और :other फ़ील्ड अलग-अलग होनी चाहिए।',
    'digits' => ':attribute फ़ील्ड में :digits अंक होने चाहिए।',
    'digits_between' => ':attribute फ़ील्ड में :min और :max के बीच अंक होने चाहिए।',
    'dimensions' => ':attribute फ़ील्ड में अमान्य छवि आयाम हैं।',
    'distinct' => ':attribute फ़ील्ड का एक डुप्लिकेट मान है।',
    'doesnt_end_with' => ':attribute फ़ील्ड निम्न में से किसी भी मान के साथ समाप्त नहीं होनी चाहिए: :values.',
    'doesnt_start_with' => ':attribute फ़ील्ड निम्न में से किसी भी मान से शुरू नहीं होनी चाहिए: :values.',
    'email' => ':attribute फ़ील्ड एक मान्य ईमेल पता होनी चाहिए।',
    'ends_with' => ':attribute फ़ील्ड निम्न में से किसी एक मान के साथ समाप्त होनी चाहिए: :values.',
    'enum' => 'चयनित :attribute अमान्य है।',
    'exists' => 'चयनित :attribute अमान्य है।',
    'extensions' => ':attribute फ़ील्ड में निम्न में से एक एक्सटेंशन होना चाहिए: :values.',
    'file' => ':attribute फ़ील्ड एक फ़ाइल होनी चाहिए।',
    'filled' => ':attribute फ़ील्ड में एक मान होना चाहिए।',
    'gt' => [
        'array' => ':attribute फ़ील्ड में :value से अधिक आइटम होने चाहिए।',
        'file' => ':attribute फ़ील्ड :value किलोबाइट से अधिक होनी चाहिए।',
        'numeric' => ':attribute फ़ील्ड :value से अधिक होनी चाहिए।',
        'string' => ':attribute फ़ील्ड में :value से अधिक वर्ण होने चाहिए।',
    ],
    'gte' => [
        'array' => ':attribute फ़ील्ड में :value या अधिक आइटम होने चाहिए।',
        'file' => ':attribute फ़ील्ड :value किलोबाइट से अधिक या बराबर होनी चाहिए।',
        'numeric' => ':attribute फ़ील्ड :value से अधिक या बराबर होनी चाहिए।',
        'string' => ':attribute फ़ील्ड में कम से कम :value वर्ण होने चाहिए।',
    ],
    'hex_color' => ':attribute फ़ील्ड एक मान्य हेक्साडेसिमल रंग होनी चाहिए।',
    'image' => ':attribute फ़ील्ड एक छवि होनी चाहिए।',
    'in' => 'चयनित :attribute अमान्य है।',
    'in_array' => ':attribute फ़ील्ड :other में मौजूद नहीं है।',
    'integer' => ':attribute फ़ील्ड एक पूर्णांक होनी चाहिए।',
    'ip' => ':attribute फ़ील्ड एक मान्य IP पता होनी चाहिए।',
    'ipv4' => ':attribute फ़ील्ड एक मान्य IPv4 पता होनी चाहिए।',
    'ipv6' => ':attribute फ़ील्ड एक मान्य IPv6 पता होनी चाहिए।',
    'json' => ':attribute फ़ील्ड एक मान्य JSON स्ट्रिंग होनी चाहिए।',
    'lowercase' => ':attribute फ़ील्ड लोअरकेस में होनी चाहिए।',
    'lt' => [
        'array' => ':attribute फ़ील्ड में :value से कम आइटम होने चाहिए।',
        'file' => ':attribute फ़ील्ड :value किलोबाइट से कम होनी चाहिए।',
        'numeric' => ':attribute फ़ील्ड :value से कम होनी चाहिए।',
        'string' => ':attribute फ़ील्ड में :value से कम वर्ण होने चाहिए।',
    ],
    'lte' => [
        'array' => ':attribute फ़ील्ड में :value से अधिक आइटम नहीं होने चाहिए।',
        'file' => ':attribute फ़ील्ड :value किलोबाइट से कम या बराबर होनी चाहिए।',
        'numeric' => ':attribute फ़ील्ड :value से कम या बराबर होनी चाहिए।',
        'string' => ':attribute फ़ील्ड में अधिकतम :value वर्ण होने चाहिए।',
    ],
    'mac_address' => ':attribute फ़ील्ड एक मान्य MAC पता होनी चाहिए।',
    'max' => [
        'array' => ':attribute फ़ील्ड में :max से अधिक आइटम नहीं होने चाहिए।',
        'file' => ':attribute फ़ील्ड :max किलोबाइट से बड़ी नहीं हो सकती।',
        'numeric' => ':attribute फ़ील्ड :max से बड़ी नहीं हो सकती।',
        'string' => ':attribute फ़ील्ड में :max से अधिक वर्ण नहीं होने चाहिए।',
    ],
    'max_digits' => ':attribute फ़ील्ड में :max से अधिक अंक नहीं होने चाहिए।',
    'mimes' => ':attribute फ़ील्ड निम्न प्रकार की फ़ाइल होनी चाहिए: :values.',
    'mimetypes' => ':attribute फ़ील्ड निम्न प्रकार की फ़ाइल होनी चाहिए: :values.',
    'min' => [
        'array' => ':attribute फ़ील्ड में कम से कम :min आइटम होने चाहिए।',
        'file' => ':attribute फ़ील्ड कम से कम :min किलोबाइट होनी चाहिए।',
        'numeric' => ':attribute फ़ील्ड कम से कम :min होनी चाहिए।',
        'string' => ':attribute फ़ील्ड में कम से कम :min वर्ण होने चाहिए।',
    ],
    'min_digits' => ':attribute फ़ील्ड में कम से कम :min अंक होने चाहिए।',
    'missing' => ':attribute फ़ील्ड गायब होनी चाहिए।',
    'missing_if' => 'जब :other :value है, तो :attribute फ़ील्ड गायब होनी चाहिए।',
    'missing_unless' => 'जब तक :other :value न हो, :attribute फ़ील्ड गायब होनी चाहिए।',
    'missing_with' => 'जब :values मौजूद है, तो :attribute फ़ील्ड गायब होनी चाहिए।',
    'missing_with_all' => 'जब :values मौजूद हैं, तो :attribute फ़ील्ड गायब होनी चाहिए।',
    'multiple_of' => ':attribute फ़ील्ड :value का गुणज होनी चाहिए।',
    'not_in' => 'चयनित :attribute अमान्य है।',
    'not_regex' => ':attribute फ़ील्ड का प्रारूप अमान्य है।',
    'numeric' => ':attribute फ़ील्ड एक संख्या होनी चाहिए।',
    'password' => [
        'letters' => ':attribute फ़ील्ड में कम से कम एक अक्षर होना चाहिए।',
        'mixed' => ':attribute फ़ील्ड में कम से कम एक अपरकेस और एक लोअरकेस अक्षर होना चाहिए।',
        'numbers' => ':attribute फ़ील्ड में कम से कम एक अंक होना चाहिए।',
        'symbols' => ':attribute फ़ील्ड में कम से कम एक प्रतीक होना चाहिए।',
        'uncompromised' => 'दिया गया :attribute एक ज्ञात डेटा लीक में पाया गया है। कृपया एक अलग :attribute चुनें।',
    ],
    'present' => ':attribute फ़ील्ड मौजूद होनी चाहिए।',
    'present_if' => 'जब :other :value है, तो :attribute फ़ील्ड मौजूद होनी चाहिए।',
    'present_unless' => 'जब तक :other :value न हो, :attribute फ़ील्ड मौजूद होनी चाहिए।',
    'present_with' => 'जब :values मौजूद है, तो :attribute फ़ील्ड मौजूद होनी चाहिए।',
    'present_with_all' => 'जब :values मौजूद हैं, तो :attribute फ़ील्ड मौजूद होनी चाहिए।',
    'prohibited' => ':attribute फ़ील्ड निषिद्ध है।',
    'prohibited_if' => 'जब :other :value है, तो :attribute फ़ील्ड निषिद्ध है।',
    'prohibited_unless' => 'जब तक :other :values में न हो, :attribute फ़ील्ड निषिद्ध है।',
    'prohibits' => ':attribute फ़ील्ड :other की उपस्थिति को निषिद्ध करती है।',
    'regex' => ':attribute फ़ील्ड का प्रारूप अमान्य है।',
    'required' => ':attribute फ़ील्ड आवश्यक है।',
    'required_array_keys' => ':attribute फ़ील्ड में निम्न के लिए प्रविष्टियाँ होनी चाहिए: :values.',
    'required_if' => 'जब :other :value है, तो :attribute फ़ील्ड आवश्यक है।',
    'required_if_accepted' => 'जब :other स्वीकार किया गया हो, तो :attribute फ़ील्ड आवश्यक है।',
    'required_unless' => 'जब तक :other :values में न हो, :attribute फ़ील्ड आवश्यक है।',
    'required_with' => 'जब :values मौजूद है, तो :attribute फ़ील्ड आवश्यक है।',
    'required_with_all' => 'जब :values मौजूद हैं, तो :attribute फ़ील्ड आवश्यक है।',
    'required_without' => 'जब :values मौजूद नहीं है, तो :attribute फ़ील्ड आवश्यक है।',
    'required_without_all' => 'जब इनमें से कोई भी :values मौजूद नहीं है, तो :attribute फ़ील्ड आवश्यक है।',
    'same' => ':attribute और :other फ़ील्ड मेल खानी चाहिए।',
    'size' => [
        'array' => ':attribute फ़ील्ड में :size आइटम होने चाहिए।',
        'file' => ':attribute फ़ील्ड :size किलोबाइट होनी चाहिए।',
        'numeric' => ':attribute फ़ील्ड :size होनी चाहिए।',
        'string' => ':attribute फ़ील्ड में :size वर्ण होने चाहिए।',
    ],
    'starts_with' => ':attribute फ़ील्ड निम्न में से किसी एक मान से शुरू होनी चाहिए: :values.',
    'string' => ':attribute फ़ील्ड एक स्ट्रिंग होनी चाहिए।',
    'timezone' => ':attribute फ़ील्ड एक मान्य समय क्षेत्र होनी चाहिए।',
    'unique' => ':attribute पहले से ही उपयोग में है।',
    'uploaded' => ':attribute अपलोड करने में विफल रहा।',
    'uppercase' => ':attribute फ़ील्ड अपरकेस में होनी चाहिए।',
    'url' => ':attribute फ़ील्ड एक मान्य URL होनी चाहिए।',
    'ulid' => ':attribute फ़ील्ड एक मान्य ULID होनी चाहिए।',
    'uuid' => ':attribute फ़ील्ड एक मान्य UUID होनी चाहिए।',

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
        'name' => 'नाम',
        'username' => 'उपयोगकर्ता नाम',
        'email' => 'ईमेल',
        'password' => 'पासवर्ड',
        'password_confirmation' => 'पासवर्ड की पुष्टि',
        'city' => 'शहर',
        'content' => 'सामग्री',
        'bio' => 'बायो',
        'title' => 'शीर्षक',
        'category' => 'श्रेणी',
        'description' => 'विवरण',
        'image' => 'छवि',
        'phone' => 'फ़ोन',
    ],

];
