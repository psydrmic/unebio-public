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

    'accepted' => ':attributeを承認してください。',
    'accepted_if' => ':otherが:valueの場合、:attributeを承認してください。',
    'active_url' => ':attributeは有効なURLではありません。',
    'after' => ':attributeには、:dateより後の日付を指定してください。',
    'after_or_equal' => ':attributeには、:date以降の日付を指定してください。',
    'alpha' => ':attributeは、アルファベットのみ使用できます。',
    'alpha_dash' => ':attributeは、アルファベット、数字、ハイフン、アンダースコアのみ使用できます。',
    'alpha_num' => ':attributeは、アルファベットと数字のみ使用できます。',
    'array' => ':attributeは配列でなければなりません。',
    'ascii' => ':attributeは、半角の英数記号のみ使用できます。',
    'before' => ':attributeには、:dateより前の日付を指定してください。',
    'before_or_equal' => ':attributeには、:date以前の日付を指定してください。',
    'between' => [
        'array' => ':attributeの項目数は、:min個から:max個の間でなければなりません。',
        'file' => ':attributeのサイズは、:minから:maxキロバイトの間でなければなりません。',
        'numeric' => ':attributeは、:minから:maxの間で指定してください。',
        'string' => ':attributeは、:min文字から:max文字の間で指定してください。',
    ],
    'boolean' => ':attributeは、trueかfalseを指定してください。',
    'confirmed' => ':attributeと確認用の入力が一致しません。',
    'current_password' => 'パスワードが正しくありません。',
    'date' => ':attributeには有効な日付を指定してください。',
    'date_equals' => ':attributeには、:dateと同じ日付を指定してください。',
    'date_format' => ':attributeは:formatの形式と一致しません。',
    'decimal' => ':attributeは、小数点以下:decimal桁で指定してください。',
    'declined' => ':attributeを拒否してください。',
    'declined_if' => ':otherが:valueの場合、:attributeを拒否してください。',
    'different' => ':attributeと:otherには、異なる内容を指定してください。',
    'digits' => ':attributeは:digits桁で指定してください。',
    'digits_between' => ':attributeは:min桁から:max桁の間で指定してください。',
    'dimensions' => ':attributeの画像サイズが無効です。',
    'distinct' => ':attributeには重複した値があります。',
    'doesnt_end_with' => ':attributeは、次のいずれかで終わってはいけません: :values。',
    'doesnt_start_with' => ':attributeは、次のいずれかで始まってはいけません: :values。',
    'email' => ':attributeには、有効なメールアドレスを指定してください。',
    'ends_with' => ':attributeは、次のいずれかで終わる必要があります: :values。',
    'enum' => '選択された:attributeは無効です。',
    'exists' => '選択された:attributeは無効です。',
    'extensions' => ':attributeは、次のいずれかの拡張子である必要があります: :values。',
    'file' => ':attributeにはファイルを指定してください。',
    'filled' => ':attributeに値を入力してください。',
    'gt' => [
        'array' => ':attributeの項目数は、:value個より多くなければなりません。',
        'file' => ':attributeのサイズは、:valueキロバイトより大きくなければなりません。',
        'numeric' => ':attributeは、:valueより大きい値でなければなりません。',
        'string' => ':attributeは、:value文字より多くなければなりません。',
    ],
    'gte' => [
        'array' => ':attributeの項目数は、:value個以上でなければなりません。',
        'file' => ':attributeのサイズは、:valueキロバイト以上でなければなりません。',
        'numeric' => ':attributeは、:value以上の値でなければなりません。',
        'string' => ':attributeは、:value文字以上でなければなりません。',
    ],
    'hex_color' => ':attributeには、有効な16進数カラーコードを指定してください。',
    'image' => ':attributeには画像を指定してください。',
    'in' => '選択された:attributeは無効です。',
    'in_array' => ':attributeが:otherに存在しません。',
    'integer' => ':attributeは整数で指定してください。',
    'ip' => ':attributeには、有効なIPアドレスを指定してください。',
    'ipv4' => ':attributeには、有効なIPv4アドレスを指定してください。',
    'ipv6' => ':attributeには、有効なIPv6アドレスを指定してください。',
    'json' => ':attributeには、有効なJSON文字列を指定してください。',
    'lowercase' => ':attributeは小文字で指定してください。',
    'lt' => [
        'array' => ':attributeの項目数は、:value個より少なくなければなりません。',
        'file' => ':attributeのサイズは、:valueキロバイトより小さくなければなりません。',
        'numeric' => ':attributeは、:valueより小さい値でなければなりません。',
        'string' => ':attributeは、:value文字より少なくなければなりません。',
    ],
    'lte' => [
        'array' => ':attributeの項目数は、:value個以下でなければなりません。',
        'file' => ':attributeのサイズは、:valueキロバイト以下でなければなりません。',
        'numeric' => ':attributeは、:value以下の値でなければなりません。',
        'string' => ':attributeは、:value文字以下でなければなりません。',
    ],
    'mac_address' => ':attributeには、有効なMACアドレスを指定してください。',
    'max' => [
        'array' => ':attributeの項目数は、:max個以下でなければなりません。',
        'file' => ':attributeのサイズは、:maxキロバイト以下でなければなりません。',
        'numeric' => ':attributeは、:max以下の値でなければなりません。',
        'string' => ':attributeは、:max文字以下で指定してください。',
    ],
    'max_digits' => ':attributeは、:max桁以下で指定してください。',
    'mimes' => ':attributeには、:values形式のファイルを指定してください。',
    'mimetypes' => ':attributeには、:values形式のファイルを指定してください。',
    'min' => [
        'array' => ':attributeの項目数は、:min個以上でなければなりません。',
        'file' => ':attributeのサイズは、:minキロバイト以上でなければなりません。',
        'numeric' => ':attributeは、:min以上の値でなければなりません。',
        'string' => ':attributeは、:min文字以上で指定してください。',
    ],
    'min_digits' => ':attributeは、:min桁以上で指定してください。',
    'missing' => ':attributeは存在しない状態にしてください。',
    'missing_if' => ':otherが:valueの場合、:attributeは存在しない状態にしてください。',
    'missing_unless' => ':otherが:valueでない限り、:attributeは存在しない状態にしてください。',
    'missing_with' => ':valuesが存在する場合、:attributeは存在しない状態にしてください。',
    'missing_with_all' => ':valuesがすべて存在する場合、:attributeは存在しない状態にしてください。',
    'multiple_of' => ':attributeは、:valueの倍数でなければなりません。',
    'not_in' => '選択された:attributeは無効です。',
    'not_regex' => ':attributeの形式が無効です。',
    'numeric' => ':attributeには数字を指定してください。',
    'password' => [
        'letters' => ':attributeには、少なくとも1文字のアルファベットを含めてください。',
        'mixed' => ':attributeには、少なくとも1つの大文字と1つの小文字を含めてください。',
        'numbers' => ':attributeには、少なくとも1つの数字を含めてください。',
        'symbols' => ':attributeには、少なくとも1つの記号を含めてください。',
        'uncompromised' => '入力された:attributeは、データ漏洩で見つかったものです。別の:attributeを選んでください。',
    ],
    'present' => ':attributeが存在している必要があります。',
    'present_if' => ':otherが:valueの場合、:attributeが存在している必要があります。',
    'present_unless' => ':otherが:valueでない限り、:attributeが存在している必要があります。',
    'present_with' => ':valuesが存在する場合、:attributeが存在している必要があります。',
    'present_with_all' => ':valuesがすべて存在する場合、:attributeが存在している必要があります。',
    'prohibited' => ':attributeは指定できません。',
    'prohibited_if' => ':otherが:valueの場合、:attributeは指定できません。',
    'prohibited_unless' => ':otherが:valuesに含まれていない限り、:attributeは指定できません。',
    'prohibits' => ':attributeが指定されている場合、:otherは指定できません。',
    'regex' => ':attributeの形式が無効です。',
    'required' => ':attributeを入力してください。',
    'required_array_keys' => ':attributeには、次の項目のエントリが必要です: :values。',
    'required_if' => ':otherが:valueの場合、:attributeを入力してください。',
    'required_if_accepted' => ':otherが承認された場合、:attributeを入力してください。',
    'required_unless' => ':otherが:valuesに含まれていない限り、:attributeを入力してください。',
    'required_with' => ':valuesが指定されている場合、:attributeを入力してください。',
    'required_with_all' => ':valuesがすべて指定されている場合、:attributeを入力してください。',
    'required_without' => ':valuesが指定されていない場合、:attributeを入力してください。',
    'required_without_all' => ':valuesが1つも指定されていない場合、:attributeを入力してください。',
    'same' => ':attributeと:otherには、同じ内容を指定してください。',
    'size' => [
        'array' => ':attributeの項目数は、:size個でなければなりません。',
        'file' => ':attributeのサイズは、:sizeキロバイトでなければなりません。',
        'numeric' => ':attributeは、:sizeでなければなりません。',
        'string' => ':attributeは、:size文字でなければなりません。',
    ],
    'starts_with' => ':attributeは、次のいずれかで始まる必要があります: :values。',
    'string' => ':attributeは文字列で指定してください。',
    'timezone' => ':attributeには、有効なタイムゾーンを指定してください。',
    'unique' => ':attributeはすでに使用されています。',
    'uploaded' => ':attributeのアップロードに失敗しました。',
    'uppercase' => ':attributeは大文字で指定してください。',
    'url' => ':attributeには、有効なURLを指定してください。',
    'ulid' => ':attributeには、有効なULIDを指定してください。',
    'uuid' => ':attributeには、有効なUUIDを指定してください。',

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
        'name' => '名前',
        'username' => 'ユーザー名',
        'email' => 'メールアドレス',
        'password' => 'パスワード',
        'password_confirmation' => 'パスワード（確認）',
        'city' => '市区町村',
        'content' => '内容',
        'bio' => '自己紹介',
        'title' => 'タイトル',
        'category' => 'カテゴリー',
        'description' => '説明',
        'image' => '画像',
        'phone' => '電話番号',
    ],

];
