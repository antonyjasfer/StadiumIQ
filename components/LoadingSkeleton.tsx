'use client';

interface Props {
  type: 'chat' | 'map' | 'card' | 'alert';
}

export default function LoadingSkeleton({ type }: Props) {
  if (type === 'chat') {
    return (
      <div className="flex flex-col space-y-4 p-4">
        <div className="flex justify-end">
          <div className="h-12 w-2/3 bg-[#004d8f]/30 rounded-2xl rounded-br-sm animate-pulse"></div>
        </div>
        <div className="flex justify-start">
          <div className="h-12 w-1/2 bg-[#004d8f]/30 rounded-2xl rounded-bl-sm animate-pulse"></div>
        </div>
        <div className="flex justify-end">
          <div className="h-16 w-3/4 bg-[#004d8f]/30 rounded-2xl rounded-br-sm animate-pulse"></div>
        </div>
      </div>
    );
  }

  if (type === 'map') {
    return (
      <div className="w-full h-full min-h-[300px] bg-[#004d8f]/30 rounded-xl animate-pulse flex items-center justify-center">
        <span className="text-white/30 font-medium">Loading Map...</span>
      </div>
    );
  }

  if (type === 'card') {
    return (
      <div className="bg-[#004d8f]/30 rounded-xl p-4 animate-pulse flex flex-col space-y-3">
        <div className="h-5 w-1/2 bg-[#004d8f]/50 rounded"></div>
        <div className="h-8 w-1/3 bg-[#004d8f]/50 rounded"></div>
        <div className="h-4 w-3/4 bg-[#004d8f]/50 rounded"></div>
      </div>
    );
  }

  if (type === 'alert') {
    return (
      <div className="w-full h-16 bg-[#004d8f]/30 animate-pulse flex items-center px-4 space-x-4 border border-[#004d8f]/50">
        <div className="w-8 h-8 rounded-full bg-[#004d8f]/50"></div>
        <div className="flex-1 space-y-2">
          <div className="h-4 w-1/3 bg-[#004d8f]/50 rounded"></div>
          <div className="h-3 w-2/3 bg-[#004d8f]/50 rounded"></div>
        </div>
      </div>
    );
  }

  return null;
}
