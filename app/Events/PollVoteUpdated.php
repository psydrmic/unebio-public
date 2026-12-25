<?php

namespace App\Events;

use Illuminate\Broadcasting\Channel;
use Illuminate\Contracts\Broadcasting\ShouldBroadcastNow;
use Illuminate\Queue\SerializesModels;

class PollVoteUpdated implements ShouldBroadcastNow
{
    use SerializesModels;

    /**
     * @param  array<int, array{id: int, label: string, votes: int}>  $options
     */
    public function __construct(
        public int $postId,
        public int $pollId,
        public array $options,
        public int $totalVotes,
    ) {}

    /**
     * @return array<int, Channel>
     */
    public function broadcastOn(): array
    {
        return [new Channel('post.'.$this->postId)];
    }

    public function broadcastAs(): string
    {
        return 'PollVoteUpdated';
    }

    /**
     * @return array<string, mixed>
     */
    public function broadcastWith(): array
    {
        return [
            'pollId' => $this->pollId,
            'options' => $this->options,
            'totalVotes' => $this->totalVotes,
        ];
    }
}
