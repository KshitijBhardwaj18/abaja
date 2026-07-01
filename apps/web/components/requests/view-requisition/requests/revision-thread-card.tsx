'use client';

import type { RequisitionType } from '@repo/types';
import { Button } from '@repo/ui/components/button';
import { Card } from '@repo/ui/components/card';
import { Textarea } from '@repo/ui/components/textarea';
import { Loader2 } from 'lucide-react';
import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import {
	useAddRevisionCommentMutation,
	useRevisionThreadsQuery,
} from '@/queries';
import { RevisionEntry } from './revision-entry';

interface RevisionThreadCardProps {
	requisition: RequisitionType;
}

export function RevisionThreadCard({ requisition }: RevisionThreadCardProps) {
	const user = useAuth();
	const { data: threads = [] } = useRevisionThreadsQuery(requisition.id);
	const addComment = useAddRevisionCommentMutation();

	const canAddComment =
		(user.id === requisition.requestedById ||
			user.id === requisition.purchaseHeadId ||
			user.id === requisition.factoryManagerId) &&
		requisition.status === 'NEEDS_REVISION';

	const [comment, setComment] = useState('');

	const handleAddComment = () => {
		if (!comment.trim()) return;
		addComment.mutate(
			{ id: requisition.id, comments: comment.trim() },
			{ onSuccess: () => setComment('') }
		);
	};

	if (!threads || threads.length === 0) return null;

	return (
		<Card className='rounded-2xl p-4 gap-0 shadow-none'>
			<h2 className='text-sm font-semibold mb-4'>Revision thread</h2>
			<div className='space-y-3'>
				{threads.map((thread) => (
					<RevisionEntry
						key={thread.id}
						name={thread.user.name}
						comment={thread.comments}
						date={thread.createdAt}
						type={thread.type}
					/>
				))}
			</div>

			{canAddComment && (
				<div className='mt-4 space-y-3'>
					<Textarea
						placeholder='Reply / note on your revision'
						value={comment}
						onChange={(e) => setComment(e.target.value)}
						rows={3}
					/>
					<Button
						className='text-white'
						disabled={!comment.trim() || addComment.isPending}
						onClick={handleAddComment}
					>
						{addComment.isPending && (
							<Loader2 className='size-4 mr-1.5 animate-spin' />
						)}
						Add reply
					</Button>
				</div>
			)}
		</Card>
	);
}
