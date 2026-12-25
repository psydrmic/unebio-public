<?php

namespace App\Notifications;

use App\Models\Message;
use Illuminate\Notifications\Notification;
use NotificationChannels\WebPush\WebPushChannel;
use NotificationChannels\WebPush\WebPushMessage;

class NewMessageNotification extends Notification
{
    public function __construct(private readonly Message $message) {}

    /**
     * @return array<int, string>
     */
    public function via(object $notifiable): array
    {
        return ['database', WebPushChannel::class];
    }

    public function toWebPush(object $notifiable, self $notification): WebPushMessage
    {
        $sender = $this->message->user;

        return (new WebPushMessage)
            ->title($sender->name)
            ->icon('/images/icon-512x512.png')
            ->body((string) str($this->message->content)->limit(80))
            ->data(['link' => '/conversations/'.$this->message->conversation_id]);
    }

    /**
     * @return array<string, mixed>
     */
    public function toDatabase(object $notifiable): array
    {
        $sender = $this->message->user;

        return [
            'type' => 'message',
            'title' => $sender->name,
            'body' => (string) str($this->message->content)->limit(80),
            'link' => '/conversations/'.$this->message->conversation_id,
            'avatarUrl' => $sender->avatarUrl(),
        ];
    }
}
