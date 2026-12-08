<?php

namespace App\Notifications;

use Illuminate\Notifications\Notification;

/** Customer ki in-app notification (database channel). data: type, title, body, orderNo. */
class CustomerNotice extends Notification
{
    public function __construct(public array $data) {}

    public function via(object $notifiable): array
    {
        return ['database'];
    }

    public function toArray(object $notifiable): array
    {
        return $this->data;
    }
}