<?php

namespace App\Notifications;

use App\Models\GroupComment;
use Illuminate\Notifications\Notification;
use NotificationChannels\WebPush\WebPushChannel;
use NotificationChannels\WebPush\WebPushMessage;

class NewGroupCommentNotification extends Notification
{
    public function __construct(
        private readonly GroupComment $comment,
        private readonly bool $isReply,
    ) {}

    /**
     * @return array<int, string>
     */
    public function via(object $notifiable): array
    {
        return ['database', WebPushChannel::class];
    }

    public function toWebPush(object $notifiable, self $notification): WebPushMessage
    {
        $author = $this->comment->user;

        return (new WebPushMessage)
            ->title($author->name)
            ->icon('/images/icon-512x512.png')
            ->body((string) str($this->comment->content)->limit(80))
            ->data(['link' => '/groupes/'.$this->comment->groupPost->group_id]);
    }

    /**
     * @return array<string, mixed>
     */
    public function toDatabase(object $notifiable): array
    {
        $author = $this->comment->user;

        return [
            'type' => $this->isReply ? 'group_reply' : 'group_comment',
            'title' => $author->name,
            'body' => (string) str($this->comment->content)->limit(80),
            'link' => '/groupes/'.$this->comment->groupPost->group_id,
            'avatarUrl' => $author->avatarUrl(),
        ];
    }
}
