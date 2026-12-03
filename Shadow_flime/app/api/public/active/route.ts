import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase";
export async function GET() {
  const db=supabaseAdmin();
  const {data: giveaway}=await db.from("giveaways").select("id,title,description,capacity,media_url,status,winner_id").eq("status","active").maybeSingle();
  if(!giveaway) return NextResponse.json({giveaway:null,count:0,participants:[]});
  const {data: participants,count}=await db.from("participants").select("id,nickname,created_at",{count:"exact"}).eq("giveaway_id",giveaway.id).order("created_at",{ascending:true});
  return NextResponse.json({giveaway,count:count || 0,participants:participants || []});
}
