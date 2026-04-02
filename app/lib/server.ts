import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';

export const withApiAuth = <TParams extends object = object>(
  handler: (
    req: NextRequest,
    context: { params: Promise<TParams> }
  ) => Promise<NextResponse>
) => {
  return async (
    req: NextRequest,
    context: { params: Promise<TParams> }
  ) => {
    const { userId } = await auth();

    if (!userId) {
      return NextResponse.json(
        { data: null, error: 'Unauthorized' },
        { status: 401 }
      );
    }

    return handler(req, context);
  };
};
