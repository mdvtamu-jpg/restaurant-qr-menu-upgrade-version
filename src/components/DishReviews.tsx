import React, { useState, useEffect } from 'react';
import { collection, onSnapshot, addDoc, serverTimestamp, query, orderBy, doc, getDoc, setDoc, updateDoc, increment } from 'firebase/firestore';
import { db } from '../firebase';
import { MessageSquareCode, Heart } from 'lucide-react';

interface DishReviewsProps {
  dishId: string;
}

export default function DishReviews({ dishId }: DishReviewsProps) {
  const [comments, setComments] = useState<any[]>([]);
  const [likesCount, setLikesCount] = useState<number>(0);
  const [userLiked, setUserLiked] = useState<boolean>(false);
  const [newComment, setNewComment] = useState("");
  const [guestName, setGuestName] = useState("");
  const [deviceId, setDeviceId] = useState<string>("");
  const [editingReview, setEditingReview] = useState<boolean>(false);

  useEffect(() => {
    let storedDeviceId = localStorage.getItem('deviceId');
    if (!storedDeviceId) {
      storedDeviceId = 'device_' + Math.random().toString(36).substring(2, 15);
      localStorage.setItem('deviceId', storedDeviceId);
    }
    setDeviceId(storedDeviceId);

    const storedLike = localStorage.getItem(`hasLiked-${dishId}`);
    setUserLiked(!!storedLike);

    const storedName = localStorage.getItem('guestName');
    if (storedName) setGuestName(storedName);
  }, [dishId]);

  useEffect(() => {
    // 1. Listen to likes count
    const statsRef = doc(db, 'dish_stats', dishId);
    const unsubStats = onSnapshot(statsRef, (docSnap) => {
      if (docSnap.exists()) {
        setLikesCount(docSnap.data().likesCount || 0);
      } else {
        setLikesCount(0);
      }
    });

    // 2. Listen to comments
    const commentsRef = collection(db, 'dishes', dishId, 'comments');
    const commentsQuery = query(commentsRef, orderBy('createdAt', 'desc'));
    const unsubComments = onSnapshot(commentsQuery, (snapshot) => {
      const msgs = snapshot.docs.map(d => ({ id: d.id, ...d.data() }));
      setComments(msgs);
    });

    return () => {
      unsubStats();
      unsubComments();
    };
  }, [dishId]);

  const existingComment = comments.find(c => c.userId === deviceId);

  const handleLike = async () => {
    try {
      const statsRef = doc(db, 'dish_stats', dishId);
      const snap = await getDoc(statsRef);
      if (userLiked) {
        if (snap.exists() && (snap.data().likesCount || 0) > 0) {
          await updateDoc(statsRef, { likesCount: increment(-1) });
        }
        setUserLiked(false);
        localStorage.removeItem(`hasLiked-${dishId}`);
      } else {
        if (!snap.exists()) {
          await setDoc(statsRef, { likesCount: 1 });
        } else {
          await updateDoc(statsRef, { likesCount: increment(1) });
        }
        setUserLiked(true);
        localStorage.setItem(`hasLiked-${dishId}`, 'true');
      }
    } catch (e: any) {
      console.error("Error liking:", e);
      alert("Failed to update love status. Please check your connection.");
    }
  };

  const startEdit = () => {
    if (existingComment) {
      setNewComment(existingComment.text);
      setGuestName(existingComment.authorName);
      setEditingReview(true);
    }
  };

  const handlePostComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim()) return;

    const finalName = guestName.trim() || 'Foodie';
    localStorage.setItem('guestName', finalName);

    try {
      if (existingComment && editingReview) {
        await updateDoc(doc(db, 'dishes', dishId, 'comments', existingComment.id), {
          text: newComment.trim(),
          authorName: finalName
        });
        setEditingReview(false);
      } else if (!existingComment) {
        await addDoc(collection(db, 'dishes', dishId, 'comments'), {
          text: newComment.trim(),
          authorName: finalName,
          userId: deviceId,
          createdAt: serverTimestamp(),
        });
        
        // Update total comment count in dish stats
        const statsRef = doc(db, 'dish_stats', dishId);
        const snap = await getDoc(statsRef);
        if (!snap.exists()) {
          await setDoc(statsRef, { commentCount: 1 });
        } else {
          await updateDoc(statsRef, { commentCount: increment(1) });
        }
      }
      setNewComment("");
    } catch (e: any) {
      console.error("Error posting comment:", e);
      alert("Failed to post review. You might have lost connection.");
    }
  };

  return (
    <div className="mt-8 bg-zinc-900/50 border border-zinc-800 p-5 rounded-2xl space-y-5">
      <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
        <h4 className="text-sm font-semibold text-zinc-100 uppercase font-mono tracking-widest flex items-center gap-2">
          <MessageSquareCode className="w-4 h-4 text-orange-400" />
          Reviews & Loves
        </h4>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-zinc-800 text-zinc-400 text-xs font-medium">
            <MessageSquareCode className="w-3.5 h-3.5" />
            {comments.length} {comments.length === 1 ? 'Review' : 'Reviews'}
          </div>
          <button 
            onClick={handleLike}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${userLiked ? 'bg-orange-500/20 text-orange-400 hover:bg-orange-500/30' : 'bg-zinc-800 text-zinc-400 hover:text-orange-400 hover:bg-zinc-700'}`}
          >
            <Heart className={`w-3.5 h-3.5 ${userLiked ? 'fill-current' : ''}`} />
            {likesCount} {likesCount === 1 ? 'Love' : 'Loves'}
          </button>
        </div>
      </div>

      <div className="space-y-4 max-h-64 overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-zinc-700">
        {comments.length === 0 ? (
          <p className="text-zinc-500 text-xs text-center italic py-4">No reviews yet. Be the first to share your thoughts!</p>
        ) : (
          comments.map(c => (
            <div key={c.id} className="bg-zinc-950/50 rounded-lg p-3 text-sm">
              <div className="flex items-center justify-between mb-1">
                <span className="text-orange-400 text-xs font-semibold">{c.authorName}</span>
                {c.createdAt && (
                  <span className="text-zinc-600 text-[10px] font-mono">
                    {new Date(c.createdAt.toDate?.() || Date.now()).toLocaleDateString()}
                  </span>
                )}
              </div>
              <p className="text-zinc-300 text-xs leading-relaxed break-words">{c.text}</p>
            </div>
          ))
        )}
      </div>

      <div className="pt-3 border-t border-zinc-800">
        {existingComment && !editingReview ? (
          <div className="flex flex-col items-center justify-center p-4 bg-orange-500/10 rounded-lg text-center border border-orange-500/20">
            <p className="text-xs text-orange-400 font-medium mb-3">Thanks for your review!</p>
            <button onClick={startEdit} className="text-[10px] uppercase tracking-widest text-orange-500 border border-orange-500/30 px-3 py-1.5 rounded-md hover:bg-orange-500/20 transition-all">Edit Review</button>
          </div>
        ) : (
          <form onSubmit={handlePostComment} className="flex flex-col gap-2">
            <input 
              type="text"
              value={guestName}
              onChange={(e) => setGuestName(e.target.value)}
              placeholder="Your Name (optional)"
              maxLength={30}
              className="w-1/3 min-w-[120px] bg-zinc-800/50 border border-zinc-700 rounded-lg px-3 py-1.5 text-xs text-zinc-200 focus:outline-none focus:border-orange-500/50"
            />
            <div className="flex gap-2">
              <input 
                type="text" 
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                placeholder={editingReview ? "Update your review..." : "Leave a review..."}
                maxLength={150}
                className="flex-1 bg-zinc-800/50 border border-zinc-700 rounded-lg px-3 py-2 text-xs text-zinc-200 focus:outline-none focus:border-orange-500/50"
              />
              {editingReview && (
                <button type="button" onClick={() => { setEditingReview(false); setNewComment(""); }} className="bg-zinc-800 hover:bg-zinc-700 text-zinc-300 px-3 py-2 rounded-lg text-xs transition-colors">Cancel</button>
              )}
              <button 
                type="submit"
                disabled={!newComment.trim()}
                className="bg-orange-500 hover:bg-orange-600 disabled:opacity-50 disabled:cursor-not-allowed text-zinc-950 font-semibold px-4 py-2 rounded-lg text-xs transition-colors"
              >
                {editingReview ? "Update" : "Post"}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
