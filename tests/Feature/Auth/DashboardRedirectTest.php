<?php

it('mengirim merchant ke /merchant/dashboard setelah login', function () {
    $merchant = makeMerchant('Kopi Redirect');

    $this->post('/login', [
        'email' => $merchant->user->email,
        'password' => 'password123',
    ])->assertRedirect('/merchant/dashboard');
});

it('mengirim creator ke /creator/dashboard setelah login', function () {
    $creator = makeCreator('creator_redirect');

    $this->post('/login', [
        'email' => $creator->user->email,
        'password' => 'password123',
    ])->assertRedirect('/creator/dashboard');
});
