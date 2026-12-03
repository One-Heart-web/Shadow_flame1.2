import { NextRequest, NextResponse } from "next/server";
import { isAdmin } from "@/lib/session";
import { supabaseAdmin } from "@/lib/supabase";

export async function PATCH(req: NextRequest, {params}:{params:{id:string}}) {
  if (!await isAdmin()) return NextResponse.json({error:"Unauthorized"},{status:401});
  const body = await req.json();
  const patch: Record<string, unknown> = {};
  if (body.status === "finished" || body.status === "active" || body.status === "archived") patch.status = body.status;
  if (body.winner_id === null || typeof body.winner_id === "string") patch.winner_id = body.winner_id;
  if (typeof body.title === "string") patch.title = body.title.trim().slice(0,100);
  if (Number.isInteger(body.capacity) && body.capacity > 0 && body.capacity <= 100000) patch.capacity = body.capacity;
  if (typeof body.description === "string") patch.description = body.description.slice(0,1000);
  if (typeof body.media_url === "string") patch.media_url = body.media_url.slice(0,1000) || null;
  const {data,error}=await supabaseAdmin().from("giveaways").update(patch).eq("id",params.id).select().single();
  if(error) return NextResponse.json({error:error.message},{status:500});
  return NextResponse.json({giveaway:data});
}
